import { log } from '@/lib/logger';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Shield, ShieldCheck, User, Search, UserMinus, UserPlus } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import {
  useUsersWithRoles,
  useAssignRole,
  useRemoveRole,
  type UserWithRole,
} from '@/features/security/hooks/use-user-roles';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { matchFirst } from '@/lib/variant';

export function UserRolesTab() {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [confirmAction, setConfirmAction] = useState<{
    type: 'assign' | 'remove';
    user: UserWithRole;
    newRole?: 'admin' | 'user';
  } | null>(null);

  const { data: users = [], isLoading, isError, refetch, isFetching } = useUsersWithRoles();
  const assignRole = useAssignRole();
  const removeRole = useRemoveRole();

  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole =
      roleFilter === 'all' ||
      (roleFilter === 'none' && user.role === null) ||
      user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleAssignRole = (user: UserWithRole, role: 'admin' | 'user') => {
    setConfirmAction({ type: 'assign', user, newRole: role });
  };

  const handleRemoveRole = (user: UserWithRole) => {
    setConfirmAction({ type: 'remove', user });
  };

  const confirmRoleChange = async () => {
    if (!confirmAction) return;

    try {
      if (confirmAction.type === 'assign' && confirmAction.newRole) {
        await assignRole.mutateAsync({
          userId: confirmAction.user.user_id,
          role: confirmAction.newRole,
        });
        toast.success(`Role ${confirmAction.newRole} atribuído a ${confirmAction.user.email}`);
      } else if (confirmAction.type === 'remove') {
        await removeRole.mutateAsync(confirmAction.user.user_id);
        toast.success(`Role removido de ${confirmAction.user.email}`);
      }
    } catch (error) {
      toast.error('Erro ao atualizar role');
      log.error(error instanceof Error ? error.message : String(error));
    } finally {
      setConfirmAction(null);
    }
  };

  const getRoleBadge = (role: 'admin' | 'user' | null) => {
    if (role === 'admin') {
      return (
        <Badge variant="info" className="gap-1">
          <ShieldCheck className="h-4 w-4" />
          Admin
        </Badge>
      );
    }
    if (role === 'user') {
      return (
        <Badge variant="info" className="gap-1">
          <User className="h-4 w-4" />
          Usuário
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="gap-1 text-muted-foreground">
        <User className="h-4 w-4" />
        Sem role
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Gerenciamento de Roles
            </CardTitle>
            <CardDescription>
              Atribua ou remova permissões de administrador para usuários
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-[200px] flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-muted-foreground" />
              <Input
                placeholder="Buscar por email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Filtrar por role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="admin">Admins</SelectItem>
                <SelectItem value="user">Usuários</SelectItem>
                <SelectItem value="none">Sem role</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {matchFirst(
          [
            [
              isLoading,
              () => (
                <div className="flex justify-center py-8">
                  <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary"></div>
                </div>
              ),
            ],
            [
              isError,
              () => (
                <ErrorState
                  title="Não foi possível carregar os usuários"
                  isRetrying={isFetching}
                  onRetry={() => refetch()}
                />
              ),
            ],
            [
              filteredUsers.length === 0,
              () => (
                <EmptyState
                  type="search"
                  title={
                    searchTerm.trim() !== '' || roleFilter !== 'all'
                      ? 'Nenhum usuário com esses filtros'
                      : 'Nenhum usuário ainda'
                  }
                  description={
                    searchTerm.trim() !== '' || roleFilter !== 'all'
                      ? 'Ajuste a busca ou limpe os filtros para ver todos os usuários.'
                      : 'Os usuários aparecem aqui conforme acessam o sistema.'
                  }
                  action={
                    searchTerm.trim() !== '' || roleFilter !== 'all' ? (
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSearchTerm('');
                          setRoleFilter('all');
                        }}
                      >
                        Limpar filtros
                      </Button>
                    ) : undefined
                  }
                  size="sm"
                />
              ),
            ],
          ],
          () => (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Role Atual</TableHead>
                  <TableHead>Desde</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.user_id}>
                    <TableCell className="font-medium">{user.email}</TableCell>
                    <TableCell>{getRoleBadge(user.role)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {user.created_at
                        ? format(new Date(user.created_at), 'dd/MM/yyyy', { locale: ptBR })
                        : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {user.role !== 'admin' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAssignRole(user, 'admin')}
                            className="gap-1"
                          >
                            <ShieldCheck className="h-4 w-4" />
                            Tornar Admin
                          </Button>
                        )}
                        {user.role === 'admin' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAssignRole(user, 'user')}
                            className="gap-1"
                          >
                            <User className="h-4 w-4" />
                            Rebaixar
                          </Button>
                        )}
                        {user.role && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveRole(user)}
                            className="gap-1 text-destructive hover:text-destructive"
                          >
                            <UserMinus className="h-4 w-4" />
                            Remover
                          </Button>
                        )}
                        {!user.role && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAssignRole(user, 'user')}
                            className="gap-1"
                          >
                            <UserPlus className="h-4 w-4" />
                            Atribuir
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )
        )}
      </CardContent>

      <AlertDialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.type === 'assign'
                ? `Atribuir role ${confirmAction.newRole}?`
                : 'Remover role?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === 'assign' ? (
                <>
                  Você está prestes a atribuir o role <strong>{confirmAction.newRole}</strong> para{' '}
                  <strong>{confirmAction.user.email}</strong>.
                  {confirmAction.newRole === 'admin' && (
                    <span className="mt-2 block text-warning-strong">
                      Administradores têm acesso completo ao painel de auditoria e gerenciamento de
                      roles.
                    </span>
                  )}
                </>
              ) : (
                <>
                  Você está prestes a remover o role de <strong>{confirmAction?.user.email}</strong>
                  . O usuário perderá todas as permissões especiais.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRoleChange}>Confirmar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

// Default export for lazy loading
export default UserRolesTab;
