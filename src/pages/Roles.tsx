import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { useUsersWithRoles } from '@/features/security/hooks/use-user-roles';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Shield, Users, Plus, Search, MoreVertical, Trash2, Edit } from 'lucide-react';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';
import { NavigationHeader } from '@/components/navigation/NavigationHeader';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { matchFirst } from '@/lib/variant';

interface UserRole {
  id: string;
  user_id: string;
  role: 'admin' | 'user';
  created_at: string;
}

export default function Roles() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newUserId, setNewUserId] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'user'>('user');
  const [roleToRemove, setRoleToRemove] = useState<UserRole | null>(null);
  const newUserIdFieldId = useId();
  const newRoleFieldId = useId();

  // Check if current user is admin
  const {
    data: isAdmin,
    isLoading: isCheckingAdmin,
    isError: isAdminError,
    refetch: refetchAdmin,
    isFetching: isRefetchingAdmin,
  } = useQuery({
    queryKey: ['isAdmin', user?.id],
    queryFn: async () => {
      if (!user?.id) return false;
      const { data, error } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin',
      });
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: directoryUsers } = useUsersWithRoles();
  const emailByUserId = new Map<string, string>(
    directoryUsers?.map((u: { user_id: string; email: string }) => [u.user_id, u.email]) ?? [],
  );

  // Fetch all user roles
  const { data: userRoles, isLoading } = useQuery({
    queryKey: ['userRoles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_roles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as UserRole[];
    },
    enabled: !!isAdmin,
  });

  // Add role mutation
  const addRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: 'admin' | 'user' }) => {
      const { error } = await supabase.from('user_roles').insert({
        user_id: userId,
        role: role,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userRoles'] });
      toast.success('Role adicionada com sucesso');
      setShowAddDialog(false);
      setNewUserId('');
      setNewRole('user');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Erro ao adicionar role');
    },
  });

  // Delete role mutation
  const deleteRoleMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('user_roles').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userRoles'] });
      toast.success('Role removida com sucesso');
      setRoleToRemove(null);
    },
    onError: (err: Error) => {
      toast.error('Não foi possível remover o perfil', { description: err.message });
    },
  });

  // Update role mutation
  const updateRoleMutation = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: 'admin' | 'user' }) => {
      const { error } = await supabase.from('user_roles').update({ role }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userRoles'] });
      toast.success('Role atualizada com sucesso');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Erro ao atualizar role');
    },
  });

  const normalizedSearch = search.trim().toLowerCase();
  const filteredRoles = (userRoles as UserRole[] | undefined)?.filter((role: UserRole) => {
    const term = normalizedSearch;
    if (!term) return true;
    const email = emailByUserId.get(role.user_id)?.toLowerCase() ?? '';
    return email.includes(term) || role.user_id.toLowerCase().includes(term);
  });

  if (isCheckingAdmin) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (isAdminError) {
    return (
      <div className="mx-auto w-full max-w-6xl p-4 md:p-6">
        <ErrorState
          title="Não foi possível conferir seu acesso"
          description="Verifique a conexão e tente de novo."
          isRetrying={isRefetchingAdmin}
          onRetry={() => refetchAdmin()}
        />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <Shield className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle>Acesso Negado</CardTitle>
            <CardDescription>
              Você não tem permissão para acessar esta página. Apenas administradores podem
              gerenciar roles.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => navigate('/dashboard')}>
              Voltar ao Início
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="mx-auto w-full max-w-[1400px] space-y-6">
        <NavigationHeader
          title="Gerenciamento de Roles"
          description="Gerencie as funções e permissões dos usuários"
          fallbackPath="/dashboard"
          actions={
            <Button className="w-full sm:w-auto" onClick={() => setShowAddDialog(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Role
            </Button>
          }
        />

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-destructive/10 p-2">
                  <Shield className="h-5 w-5 text-destructive-strong" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {(userRoles as UserRole[] | undefined)?.filter(
                      (r: UserRole) => r.role === 'admin'
                    ).length || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Administradores</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="bg-info/10/10 rounded-lg p-2">
                  <Users className="h-5 w-5 text-info-strong" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {(userRoles as UserRole[] | undefined)?.filter(
                      (r: UserRole) => r.role === 'user'
                    ).length || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Usuários</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Buscar por e-mail ou ID"
            placeholder="Buscar por e-mail ou ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>

        {/* Roles List */}
        <Card>
          <CardHeader>
            <CardTitle>Usuários e Roles</CardTitle>
            <CardDescription>Lista de todos os usuários com suas respectivas roles</CardDescription>
          </CardHeader>
          <CardContent>
            {matchFirst(
              [
                [
                  isLoading,
                  () => <div className="py-8 text-center text-muted-foreground">Carregando...</div>,
                ],
                [
                  filteredRoles?.length === 0,
                  () => (
                    <div className="py-8 text-center text-muted-foreground">
                      Nenhum usuário encontrado
                    </div>
                  ),
                ],
              ],
              () => (
                <div className="rounded-lg border">
                  {filteredRoles?.map((userRole: UserRole) => (
                    <div
                      key={userRole.id}
                      className="flex min-h-[52px] items-center justify-between gap-3 border-b px-3 py-2 last:border-b-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          className="truncate text-sm font-medium"
                          title={emailByUserId.get(userRole.user_id) ?? userRole.user_id}
                        >
                          {emailByUserId.get(userRole.user_id) ?? `ID ${userRole.user_id.slice(0, 8)}…`}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          ID {userRole.user_id.slice(0, 8)}… · desde{' '}
                          {new Date(userRole.created_at).toLocaleDateString('pt-BR')}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <Badge variant={userRole.role === 'admin' ? 'default' : 'secondary'}>
                          {userRole.role === 'admin' ? 'Administrador' : 'Usuário'}
                        </Badge>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Mais ações de ${emailByUserId.get(userRole.user_id) ?? userRole.user_id}`}
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() =>
                                updateRoleMutation.mutate({
                                  id: userRole.id,
                                  role: userRole.role === 'admin' ? 'user' : 'admin',
                                })
                              }
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Alterar para {userRole.role === 'admin' ? 'Usuário' : 'Administrador'}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => setRoleToRemove(userRole)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Remover Role
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </CardContent>
        </Card>

        {/* Add Role Dialog */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Adicionar Role</DialogTitle>
              <DialogDescription>Atribua uma role a um usuário existente</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={newUserIdFieldId}>ID do Usuário</Label>
                <Input
                  id={newUserIdFieldId}
                  placeholder="UUID do usuário"
                  value={newUserId}
                  onChange={(e) => setNewUserId(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={newRoleFieldId}>Role</Label>
                <Select value={newRole} onValueChange={(v: 'admin' | 'user') => setNewRole(v)}>
                  <SelectTrigger id={newRoleFieldId}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Cancelar
              </Button>
              <Button
                onClick={() => addRoleMutation.mutate({ userId: newUserId, role: newRole })}
                disabled={!newUserId || addRoleMutation.isPending}
              >
                {addRoleMutation.isPending ? 'Adicionando...' : 'Adicionar'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <ConfirmDialog
          open={!!roleToRemove}
          onOpenChange={(open) => {
            if (!open && !deleteRoleMutation.isPending) setRoleToRemove(null);
          }}
          title={`Remover o perfil de acesso de ${emailByUserId.get(roleToRemove?.user_id ?? '') ?? roleToRemove?.user_id ?? ''}?`}
          description={`O usuário ${roleToRemove?.user_id ?? ''} deixa de ter as permissões do perfil ${roleToRemove?.role ?? ''}. Essa ação não pode ser desfeita.`}
          confirmLabel="Remover perfil"
          variant="danger"
          isLoading={deleteRoleMutation.isPending}
          onConfirm={async () => {
            if (!roleToRemove) return;
            await deleteRoleMutation.mutateAsync(roleToRemove.id);
          }}
        />
      </div>
    </div>
  );
}
