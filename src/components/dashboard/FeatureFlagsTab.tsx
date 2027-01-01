import { memo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Trash2, Loader2, Flag, Settings2 } from 'lucide-react';
import { useFeatureFlags } from '@/hooks/use-feature-flags';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { useWhitelabel } from '@/hooks/use-whitelabel';
import { Separator } from '@/components/ui/separator';

function FeatureFlagsTabBase() {
  const { flags, isLoading, isError, isFetching, refetch, toggleFlag, createFlag, deleteFlag } =
    useFeatureFlags();
  const { config: wlConfig, saveConfig: saveWlConfig } = useWhitelabel();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [flagToDelete, setFlagToDelete] = useState<{
    id: string;
    name: string;
    key: string;
  } | null>(null);
  const [newFlag, setNewFlag] = useState({ key: '', name: '', description: '' });
  const [wlForm, setWlForm] = useState({
    custom_domain: wlConfig?.custom_domain || '',
    hide_branding: wlConfig?.hide_branding || false,
    custom_pixel_path: wlConfig?.custom_pixel_path || '/px',
    custom_link_path: wlConfig?.custom_link_path || '/l',
  });

  const handleCreateFlag = async () => {
    if (!newFlag.key || !newFlag.name) return;
    await createFlag.mutateAsync(newFlag);
    setNewFlag({ key: '', name: '', description: '' });
    setIsCreateOpen(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="mb-2 h-16 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Marcadores de funcionalidades */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Flag className="h-5 w-5" />
                Marcadores de funcionalidades
              </CardTitle>
              <CardDescription>
                Gerencie funcionalidades do sistema de forma dinâmica
              </CardDescription>
            </div>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-1 h-4 w-4" />
                  Novo marcador
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Criar marcador</DialogTitle>
                  <DialogDescription>
                    Adicione um novo marcador para controlar funcionalidades
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="flag-key">Chave (slug)</Label>
                    <Input
                      id="flag-key"
                      placeholder="ex: new_dashboard"
                      value={newFlag.key}
                      onChange={(e) =>
                        setNewFlag((p) => ({
                          ...p,
                          key: e.target.value.replace(/\s/g, '_').toLowerCase(),
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="flag-name">Nome</Label>
                    <Input
                      id="flag-name"
                      placeholder="ex: Novo Dashboard"
                      value={newFlag.name}
                      onChange={(e) => setNewFlag((p) => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="flag-description">Descrição</Label>
                    <Input
                      id="flag-description"
                      placeholder="Descrição opcional"
                      value={newFlag.description}
                      onChange={(e) => setNewFlag((p) => ({ ...p, description: e.target.value }))}
                    />
                  </div>
                  <Button
                    onClick={handleCreateFlag}
                    className="w-full"
                    disabled={createFlag.isPending}
                  >
                    {createFlag.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="mr-2 h-4 w-4" />
                    )}
                    Criar marcador
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isError ? (
            <ErrorState
              title="Não foi possível carregar os recursos em teste"
              description="Verifique sua conexão e tente de novo."
              onRetry={() => refetch()}
              isRetrying={isFetching}
            />
          ) : flags.length === 0 ? (
            <EmptyState
              type="search"
              title="Nenhum recurso em teste"
              description="Crie um recurso para ligar ou desligar uma função sem publicar de novo."
              actionLabel="Novo recurso"
              onAction={() => setIsCreateOpen(true)}
            />
          ) : (
            <div className="space-y-3">
              {flags.map((flag) => (
                <div
                  key={flag.id}
                  className="flex items-center justify-between rounded-lg border bg-card p-3 transition-colors hover:bg-muted/50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{flag.name}</span>
                      <Badge variant="outline" className="font-mono text-xs">
                        {flag.key}
                      </Badge>
                      {flag.percentage < 100 && (
                        <Badge variant="secondary" className="text-xs">
                          {flag.percentage}%
                        </Badge>
                      )}
                    </div>
                    {flag.description && (
                      <p className="mt-0.5 text-xs text-muted-foreground">{flag.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <Switch
                      checked={flag.enabled}
                      aria-label={`Ativar ${flag.name}`}
                      disabled={toggleFlag.isPending && toggleFlag.variables?.id === flag.id}
                      onCheckedChange={(enabled) => toggleFlag.mutate({ id: flag.id, enabled })}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label={`Excluir ${flag.name}`}
                      onClick={() => setFlagToDelete(flag)}
                      disabled={deleteFlag.isPending}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Separator />

      {/* White-label Config */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings2 className="h-5 w-5" />
            Rastreamento com marca pr\u00f3pria
          </CardTitle>
          <CardDescription>
            Personalize pixels e links de rastreamento removendo a marca FUXICO
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="wl-domain">Domínio Customizado</Label>
              <Input
                id="wl-domain"
                placeholder="track.seudominio.com"
                value={wlForm.custom_domain}
                onChange={(e) => setWlForm((p) => ({ ...p, custom_domain: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wl-pixel">Caminho do pixel</Label>
              <Input
                id="wl-pixel"
                value={wlForm.custom_pixel_path}
                onChange={(e) => setWlForm((p) => ({ ...p, custom_pixel_path: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wl-link">Caminho do link</Label>
              <Input
                id="wl-link"
                value={wlForm.custom_link_path}
                onChange={(e) => setWlForm((p) => ({ ...p, custom_link_path: e.target.value }))}
              />
            </div>
            <div className="flex items-center gap-3 pt-6">
              <Switch
                id="wl-hide-branding"
                checked={wlForm.hide_branding}
                onCheckedChange={(v) => setWlForm((p) => ({ ...p, hide_branding: v }))}
              />
              <Label htmlFor="wl-hide-branding">Ocultar branding FUXICO</Label>
            </div>
          </div>
          <Button onClick={() => saveWlConfig.mutate(wlForm)} disabled={saveWlConfig.isPending}>
            {saveWlConfig.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Salvar Configuração
          </Button>
        </CardContent>
      </Card>
      <AlertDialog
        open={!!flagToDelete}
        onOpenChange={(open) => {
          if (!open && !deleteFlag.isPending) setFlagToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir o recurso “{flagToDelete?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              A chave {flagToDelete?.key} deixa de existir e o recurso volta ao comportamento
              padrão. Não dá para desfazer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteFlag.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: 'destructive' })}
              disabled={deleteFlag.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (!flagToDelete) return;
                const id = flagToDelete.id;
                deleteFlag.mutate(id, { onSettled: () => setFlagToDelete(null) });
              }}
            >
              {deleteFlag.isPending ? 'Excluindo…' : 'Excluir recurso'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export const FeatureFlagsTab = memo(FeatureFlagsTabBase);
export default FeatureFlagsTab;
