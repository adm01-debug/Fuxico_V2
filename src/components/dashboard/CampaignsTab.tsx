import { useState, memo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  useCampaigns,
  useCreateCampaign,
  useUpdateCampaign,
  useDeleteCampaign,
  CampaignWithStats,
} from '@/hooks/use-campaigns';
import {
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  FolderOpen,
  Mail,
  MousePointerClick,
  Eye,
  Archive,
  CheckCircle,
} from 'lucide-react';

function formatCampaignDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

import { Pagination } from '@/components/ui/pagination';

const PAGE_SIZE = 20;

function CampaignsTabBase() {
  const { data: campaigns, isLoading, isError, refetch } = useCampaigns();
  const createCampaign = useCreateCampaign();
  const updateCampaign = useUpdateCampaign();
  const deleteCampaign = useDeleteCampaign();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<CampaignWithStats | null>(null);
  const [deletingCampaign, setDeletingCampaign] = useState<CampaignWithStats | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [page, setPage] = useState(1);

  const handleCreate = async () => {
    if (!formData.name.trim()) return;
    await createCampaign.mutateAsync(formData);
    setFormData({ name: '', description: '' });
    setIsCreateOpen(false);
  };

  const handleUpdate = async () => {
    if (!editingCampaign || !formData.name.trim()) return;
    await updateCampaign.mutateAsync({
      id: editingCampaign.id,
      name: formData.name,
      description: formData.description,
    });
    setEditingCampaign(null);
    setFormData({ name: '', description: '' });
  };


  const handleArchive = async (campaign: CampaignWithStats) => {
    await updateCampaign.mutateAsync({
      id: campaign.id,
      status: campaign.status === 'archived' ? 'active' : 'archived',
    });
  };

  const openEditDialog = (campaign: CampaignWithStats) => {
    setEditingCampaign(campaign);
    setFormData({ name: campaign.name, description: campaign.description || '' });
  };

  // Calculate totals
  const totals = campaigns?.reduce(
    (acc, c) => ({
      emails: acc.emails + c.total_emails,
      opens: acc.opens + c.total_opens,
      clicks: acc.clicks + c.total_clicks,
    }),
    { emails: 0, opens: 0, clicks: 0 }
  ) || { emails: 0, opens: 0, clicks: 0 };

  const pageStart = (page - 1) * PAGE_SIZE;
  const pageItems = (campaigns ?? []).slice(pageStart, pageStart + PAGE_SIZE);

  if (isError) {
    return (
      <ErrorState
        title="Não foi possível carregar as campanhas"
        description="Verifique a conexão e tente de novo."
        onRetry={() => refetch()}
      />
    );
  }

  if (isLoading) {
    return <CampaignsSkeleton />;
  }

  return (
    <div role="region" aria-label="CampaignsTab" className="space-y-6">
      {/* Barra de ação */}
      <div className="flex items-center justify-end">
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nova campanha
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Nova Campanha</DialogTitle>
              <DialogDescription>
                Crie uma campanha para agrupar e comparar emails relacionados.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome da Campanha</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Ex: Black Friday 2024"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descrição (opcional)</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Descreva o objetivo desta campanha..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={handleCreate}
                loading={createCampaign.isPending}
                disabled={createCampaign.isPending || !formData.name.trim()}
              >
                Criar Campanha
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card role="article">
          <CardContent className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Campanhas</p>
                <p className="text-2xl font-bold tabular-nums">{campaigns?.length || 0}</p>
              </div>
              <div className="rounded-full bg-info/10 p-3 text-info-strong">
                <FolderOpen className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card role="article">
          <CardContent className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Emails</p>
                <p className="text-2xl font-bold tabular-nums">{totals.emails}</p>
              </div>
              <div className="rounded-full bg-success/10 p-3 text-success-strong">
                <Mail className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card role="article">
          <CardContent className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Aberturas</p>
                <p className="text-2xl font-bold tabular-nums">{totals.opens}</p>
              </div>
              <div className="rounded-full bg-accent/10 p-3 text-accent-strong">
                <Eye className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Cliques</p>
                <p className="text-2xl font-bold tabular-nums">{totals.clicks}</p>
              </div>
              <div className="rounded-full bg-warning/10 p-3 text-warning-strong">
                <MousePointerClick className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Campaigns Table */}
      <Card>
        <CardContent className="pt-4">
          {campaigns && campaigns.length > 0 ? (
            <div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-full max-w-0">Campanha</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead numeric>Emails</TableHead>
                    <TableHead numeric className="hidden whitespace-nowrap md:table-cell">
                      Abertura
                    </TableHead>
                    <TableHead numeric className="hidden whitespace-nowrap md:table-cell">
                      Clique
                    </TableHead>
                    <TableHead numeric className="hidden md:table-cell">Taxa Abertura</TableHead>
                    <TableHead numeric className="hidden md:table-cell">Taxa Cliques</TableHead>
                    <TableHead className="hidden lg:table-cell">Criada em</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageItems.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell className="w-full max-w-0">
                        <div className="min-w-0">
                          <p className="truncate font-medium" title={campaign.name}>
                            {campaign.name}
                          </p>
                          {campaign.description && (
                            <p
                              className="truncate text-sm text-muted-foreground"
                              title={campaign.description}
                            >
                              {campaign.description}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={campaign.status === 'active' ? 'default' : 'secondary'}>
                          {campaign.status === 'active' ? (
                            <>
                              <CheckCircle className="mr-1 h-4 w-4" /> Ativa
                            </>
                          ) : (
                            <>
                              <Archive className="mr-1 h-4 w-4" /> Arquivada
                            </>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell numeric className="font-medium">
                        {campaign.total_emails}
                      </TableCell>
                      <TableCell numeric className="hidden md:table-cell">{campaign.total_opens}</TableCell>
                      <TableCell numeric className="hidden md:table-cell">{campaign.total_clicks}</TableCell>
                      <TableCell className="hidden text-right tabular-nums md:table-cell">
                        <Badge variant={campaign.open_rate >= 20 ? 'default' : 'secondary'}>
                          {campaign.open_rate}%
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden text-right tabular-nums md:table-cell">
                        <Badge variant={campaign.click_rate >= 5 ? 'default' : 'secondary'}>
                          {campaign.click_rate}%
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden whitespace-nowrap text-muted-foreground lg:table-cell">
                        {formatCampaignDate(campaign.created_at)}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              aria-label={`Mais ações de ${campaign.name}`}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditDialog(campaign)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleArchive(campaign)}>
                              <Archive className="mr-2 h-4 w-4" />
                              {campaign.status === 'active' ? 'Arquivar' : 'Reativar'}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setDeletingCampaign(campaign)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Pagination
                page={page}
                pageSize={PAGE_SIZE}
                total={campaigns.length}
                onPageChange={setPage}
              />
            </div>
          ) : (
            <EmptyState
              type="campaigns"
              title="Nenhuma campanha criada"
              description="Crie campanhas para organizar e comparar a performance dos seus emails"
              action={
                <Button onClick={() => setIsCreateOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Criar Primeira Campanha
                </Button>
              }
            />
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingCampaign} onOpenChange={(open) => !open && setEditingCampaign(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Campanha</DialogTitle>
            <DialogDescription>Atualize as informações da campanha.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nome da Campanha</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Descrição</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingCampaign(null)}>
              Cancelar
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={updateCampaign.isPending || !formData.name.trim()}
              loading={updateCampaign.isPending}
            >
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deletingCampaign}
        onOpenChange={(open) => {
          if (!open && !deleteCampaign.isPending) setDeletingCampaign(null);
        }}
        title={`Excluir a campanha ${deletingCampaign?.name ?? ''}?`}
        description="Os dados de envio e acompanhamento dela deixam de aparecer. Não dá para desfazer."
        confirmLabel="Excluir campanha"
        variant="danger"
        isLoading={deleteCampaign.isPending}
        onConfirm={async () => {
          if (!deletingCampaign) return;
          await deleteCampaign.mutateAsync(deletingCampaign.id);
          setDeletingCampaign(null);
        }}
      />
    </div>
  );
}

function CampaignsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Skeleton className="h-10 w-36" />
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16" />
                </div>
                <Skeleton className="h-12 w-12 rounded-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="pt-4">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export const CampaignsTab = memo(CampaignsTabBase);
export default CampaignsTab;
