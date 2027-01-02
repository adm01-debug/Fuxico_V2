import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

import { toast } from 'sonner';
import { Shield, Key, Save, Loader2, Users, UserCog } from 'lucide-react';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { NavigationHeader } from '@/components/navigation/NavigationHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CreatePermissionDialog, EditPermissionDialog } from './permissions/PermissionFormDialog';
import { PermissionMatrix } from './permissions/PermissionMatrix';
import { PermissionListView } from './permissions/PermissionListView';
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

export default function Permissions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedRole, setSelectedRole] = useState<'admin' | 'user'>('user');
  const [pendingChanges, setPendingChanges] = useState<Map<string, boolean>>(new Map());
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(null);
  const [newPermission, setNewPermission] = useState({
    name: '',
    description: '',
    permission_key: '',
    category: 'general',
  });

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
      const { data, error } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: permissions, isLoading: isLoadingPermissions } = useQuery({
    queryKey: ['permissions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('permissions')
        .select('*')
        .order('category')
        .order('name');
      if (error) throw error;
      return data as Permission[];
    },
    enabled: isAdmin === true,
  });

  const { data: rolePermissions } = useQuery({
    queryKey: ['rolePermissions'],
    queryFn: async () => {
      const { data, error } = await supabase.from('role_permissions').select('*');
      if (error) throw error;
      return data as RolePermission[];
    },
    enabled: isAdmin === true,
  });

  const createPermissionMutation = useMutation({
    mutationFn: async (perm: typeof newPermission) => {
      const { error } = await supabase.from('permissions').insert({
        name: perm.name,
        description: perm.description || null,
        permission_key: perm.permission_key,
        category: perm.category,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['permissions'] });
      setShowCreateDialog(false);
      setNewPermission({ name: '', description: '', permission_key: '', category: 'general' });
      toast.success('Permissão criada com sucesso');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Erro ao criar permissão');
    },
  });

  const updatePermissionMutation = useMutation({
    mutationFn: async (perm: Permission) => {
      const { error } = await supabase
        .from('permissions')
        .update({
          name: perm.name,
          description: perm.description,
          permission_key: perm.permission_key,
          category: perm.category,
        })
        .eq('id', perm.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['permissions'] });
      setEditingPermission(null);
      toast.success('Permissão atualizada');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Erro ao atualizar permissão');
    },
  });

  const [permissionToRemove, setPermissionToRemove] = useState<Permission | null>(null);

  const deletePermissionMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error: linksError } = await supabase
        .from('role_permissions')
        .delete()
        .eq('permission_id', id);
      if (linksError) throw linksError;
      const { error } = await supabase.from('permissions').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['permissions'] });
      queryClient.invalidateQueries({ queryKey: ['rolePermissions'] });
      toast.success('Permissão removida');
    },
    onError: (err: Error) => {
      toast.error('Não foi possível remover a permissão', { description: err.message });
    },
  });

  const savePermissionsMutation = useMutation({
    mutationFn: async () => {
      for (const [permissionId, isEnabled] of Array.from(pendingChanges.entries())) {
        if (isEnabled) {
          const { error } = await supabase
            .from('role_permissions')
            .upsert(
              { role: selectedRole, permission_id: permissionId },
              { onConflict: 'role,permission_id' }
            );
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('role_permissions')
            .delete()
            .eq('role', selectedRole)
            .eq('permission_id', permissionId);
          if (error) throw error;
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rolePermissions'] });
      setPendingChanges(new Map());
      toast.success('Permissões salvas com sucesso');
    },
    onError: (err: Error) => {
      toast.error('Não foi possível salvar as permissões. Suas marcações continuam na tela.', {
        description: err.message,
      });
    },
  });

  const hasPermission = (permissionId: string) => {
    if (pendingChanges.has(permissionId)) return pendingChanges.get(permissionId);
    return rolePermissions?.some(
      (rp) => rp.role === selectedRole && rp.permission_id === permissionId
    );
  };

  const togglePermission = (permissionId: string) => {
    const currentValue = hasPermission(permissionId);
    setPendingChanges(new Map(pendingChanges.set(permissionId, !currentValue)));
  };

  const userPermissionCount = rolePermissions?.filter((rp) => rp.role === 'user').length ?? 0;
  const adminPermissionCount = permissions?.length ?? 0;

  if (isCheckingAdmin) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
        <Skeleton className="h-96 w-full" />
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
            <CardDescription>Você não tem permissão para acessar esta página.</CardDescription>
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
          title="Gerenciamento de Permissões"
          description="Configure permissões granulares por role"
          fallbackPath="/dashboard"
          actions={
            <>
              <Button variant="outline" onClick={() => navigate('/roles')}>
                <UserCog className="mr-2 h-4 w-4" />
                Perfis de acesso
              </Button>
              <CreatePermissionDialog
                open={showCreateDialog}
                onOpenChange={setShowCreateDialog}
                newPermission={newPermission}
                setNewPermission={setNewPermission}
                onSubmit={() => createPermissionMutation.mutate(newPermission)}
                isPending={createPermissionMutation.isPending}
              />
              {pendingChanges.size > 0 && (
                <Button
                  onClick={() => savePermissionsMutation.mutate()}
                  disabled={savePermissionsMutation.isPending}
                >
                  {savePermissionsMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Salvar ({pendingChanges.size})
                </Button>
              )}
            </>
          }
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-2">
                  <Key className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{permissions?.length ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Total de Permissões</p>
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
                  <p className="text-2xl font-bold">{userPermissionCount}</p>
                  <p className="text-xs text-muted-foreground">Permissões do Usuário</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-success/10 p-2">
                  <Shield className="h-5 w-5 text-success-strong" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{adminPermissionCount}</p>
                  <p className="text-xs text-muted-foreground">Permissões do Admin</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="matrix">
          <TabsList>
            <TabsTrigger value="matrix">Matriz de Permissões</TabsTrigger>
            <TabsTrigger value="list">Lista de Permissões</TabsTrigger>
          </TabsList>
          <TabsContent value="matrix" className="space-y-4">
            <PermissionMatrix
              selectedRole={selectedRole}
              onRoleChange={(r) => {
                setSelectedRole(r);
                setPendingChanges(new Map());
              }}
              permissions={permissions}
              isLoading={isLoadingPermissions}
              hasPermission={hasPermission}
              togglePermission={togglePermission}
            />
          </TabsContent>
          <TabsContent value="list">
            <PermissionListView
              permissions={permissions}
              rolePermissions={rolePermissions}
              isLoading={isLoadingPermissions}
              onEdit={setEditingPermission}
              onDelete={(id) => deletePermissionMutation.mutateAsync(id)}
              isDeleting={deletePermissionMutation.isPending}
            />
          </TabsContent>
        </Tabs>

        <ConfirmDialog
          open={!!permissionToRemove}
          onOpenChange={(open) => {
            if (!open && !deletePermissionMutation.isPending) setPermissionToRemove(null);
          }}
          title={`Remover a permissão ${permissionToRemove?.name ?? ''}?`}
          description="Ela deixa de ser exibida e deixa de estar vinculada a todos os perfis. Essa ação não pode ser desfeita."
          confirmLabel="Remover permissão"
          variant="danger"
          isLoading={deletePermissionMutation.isPending}
          onConfirm={async () => {
            if (!permissionToRemove) return;
            await deletePermissionMutation.mutateAsync(permissionToRemove.id);
            setPermissionToRemove(null);
          }}
        />

        <EditPermissionDialog
          permission={editingPermission}
          onClose={() => setEditingPermission(null)}
          onSubmit={(perm) => updatePermissionMutation.mutate(perm)}
          isPending={updatePermissionMutation.isPending}
        />
      </div>
    </div>
  );
}
