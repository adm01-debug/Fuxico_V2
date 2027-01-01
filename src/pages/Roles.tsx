import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Shield, Users, Plus, Search, MoreVertical, Trash2, Edit } from 'lucide-react';
import { NavigationHeader } from '@/components/navigation/NavigationHeader';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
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
import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';
import { matchFirst } from '@/lib/variant';
import { formatDate } from '@/lib/br-formats';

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

  // Check if current user is admin
  const {
    data: isAdmin,
    isLoading: isCheckingAdmin,
    isError: isAdminError,
    refetch: refetchIsAdmin,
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
  const confirmRemoveRole = async () => {
    if (!roleToRemove) return;
    try {
      await deleteRoleMutation.mutateAsync(roleToRemove.id);
      setRoleToRemove(null);
    } catch {
      // O erro já é mostrado pelo onError da mutation; a janela fica aberta.
    }
  };

  const deleteRoleMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('user_roles').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userRoles'] });
      toast.success('Role removida com sucesso');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Erro ao remover role');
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

  const filteredRoles = (userRoles as UserRole[] | undefined)?.filter((role: UserRole) =>
    role.user_id.toLowerCase().includes(search.toLowerCase())
  );

  if (isCheckingAdmin) {
    return (
      <div className="mx-auto w-full max-w-[1400px] space-y-6 p-4 md:p-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (isAdminError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <ErrorState
          title="Não foi possível conferir seu acesso"
          description="Verifique a conexão e tente de novo."
          onRetry={() => refetchIsAdmin()}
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
            <Button className="w-full" onClick={() => navigate('/')}>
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
            aria-label="Buscar por ID do usuário"
            placeholder="Buscar por ID do usuário..."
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
                <div className="space-y-2">
                  {filteredRoles?.map((userRole: UserRole) => (
                    <div
                      key={userRole.id}
                      className="flex flex-col gap-3 rounded-lg bg-muted/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div
                          className={`h-2 w-2 rounded-full ${
                            userRole.role === 'admin' ? 'bg-destructive' : 'bg-info/10'
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-mono text-sm" title={userRole.user_id}>
                            {userRole.user_id}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Adicionado em {formatDate(userRole.created_at)}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <Badge variant={userRole.role === 'admin' ? 'destructive' : 'secondary'}>
                          {userRole.role}
                        </Badge>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Ações de ${userRole.user_id}`}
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
                              Alterar para {userRole.role === 'admin' ? 'User' : 'Admin'}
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
                <Label htmlFor="role-user">ID do Usuário</Label>
                <Input
                  id="role-user"
                  placeholder="UUID do usuário"
                  value={newUserId}
                  onChange={(e) => setNewUserId(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role-type">Role</Label>
                <Select value={newRole} onValueChange={(v: 'admin' | 'user') => setNewRole(v)}>
                  <SelectTrigger id="role-type">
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
          title="Remover perfil de acesso"
          description={`Remover o perfil de acesso de ${roleToRemove?.user_id ?? ''}?`}
          confirmLabel="Remover"
          onConfirm={confirmRemoveRole}
          isLoading={deleteRoleMutation.isPending}
        />
      </div>
    </div>
  );
}
