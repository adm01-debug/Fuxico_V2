import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Edit, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';
import { CATEGORIES } from './permission-categories';

interface Permission {
  id: string;
  name: string;
  description: string | null;
  permission_key: string;
  category: string;
}

interface RolePermission {
  id: string;
  role: 'admin' | 'user';
  permission_id: string;
}

interface PermissionListViewProps {
  permissions?: Permission[];
  rolePermissions?: RolePermission[];
  isLoading: boolean;
  onEdit: (perm: Permission) => void;
  onDelete: (id: string) => void | Promise<unknown>;
  isDeleting?: boolean;
}

export function PermissionListView({
  permissions,
  rolePermissions,
  isLoading,
  onEdit,
  onDelete,
  isDeleting,
}: PermissionListViewProps) {
  const [permissionToRemove, setPermissionToRemove] = useState<Permission | null>(null);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Todas as Permissões</CardTitle>
        <CardDescription>Gerencie todas as permissões do sistema</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Chave</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead className="w-24">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {permissions?.map((perm) => (
                <TableRow key={perm.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{perm.name}</p>
                      {perm.description && (
                        <p className="line-clamp-1 text-xs text-muted-foreground">
                          {perm.description}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <code className="rounded bg-muted px-2 py-0.5 text-xs">
                      {perm.permission_key}
                    </code>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {CATEGORIES.find((c) => c.value === perm.category)?.label || perm.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Badge variant="default" className="text-xs">
                        admin
                      </Badge>
                      {rolePermissions?.some(
                        (rp) => rp.permission_id === perm.id && rp.role === 'user'
                      ) && (
                        <Badge variant="secondary" className="text-xs">
                          user
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Editar ${perm.name}`}
                        onClick={() => onEdit(perm)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remover ${perm.name}`}
                        className="text-destructive hover:text-destructive"
                        onClick={() => setPermissionToRemove(perm)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <ConfirmDialog
          open={!!permissionToRemove}
          onOpenChange={(open) => {
            if (!open && !isDeleting) setPermissionToRemove(null);
          }}
          title={`Remover a permissão ${permissionToRemove?.name ?? ''}?`}
          description="Ela deixa de ser exibida e deixa de estar vinculada a todos os perfis. Essa ação não pode ser desfeita."
          confirmLabel="Remover permissão"
          variant="danger"
          isLoading={isDeleting}
          onConfirm={async () => {
            if (!permissionToRemove) return;
            await onDelete(permissionToRemove.id);
            setPermissionToRemove(null);
          }}
        />
      </CardContent>
    </Card>
  );
}
