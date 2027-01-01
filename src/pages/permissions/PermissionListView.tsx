import { useState } from 'react';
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
import { CATEGORIES } from './permission-categories';
import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';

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
}

export function PermissionListView({
  permissions,
  rolePermissions,
  isLoading,
  onEdit,
  onDelete,
}: PermissionListViewProps) {
  const [permToDelete, setPermToDelete] = useState<Permission | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!permToDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(permToDelete.id);
      setPermToDelete(null);
    } catch {
      // O erro já é mostrado por quem chamou; a janela fica aberta para tentar de novo.
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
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
                          onClick={() => onEdit(perm)}
                          aria-label={`Editar ${perm.name}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setPermToDelete(perm)}
                          aria-label={`Excluir ${perm.name}`}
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
        </CardContent>
      </Card>
      <ConfirmDialog
        open={!!permToDelete}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setPermToDelete(null);
        }}
        title="Remover permissão"
        description={`Remover a permissão ${permToDelete?.name ?? ''}?`}
        confirmLabel="Remover"
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
      />
    </>
  );
}
