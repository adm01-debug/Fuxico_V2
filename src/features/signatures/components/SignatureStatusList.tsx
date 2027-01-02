import { useState } from 'react';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Check, Copy, FileSignature, XCircle } from 'lucide-react';
import {
  buildSignUrl,
  SIGNER_STATUS_LABELS,
  SIGNATURE_STATUS_LABELS,
  useCancelSignatureRequest,
  useSignatureRequests,
  type SignatureRequest,
  type SignatureRequestStatus,
  type SignatureSignerStatus,
} from '../hooks/use-signatures';

const REQUEST_BADGE_VARIANT: Record<
  SignatureRequestStatus,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  draft: 'outline',
  sent: 'default',
  in_progress: 'default',
  completed: 'secondary',
  cancelled: 'destructive',
  expired: 'destructive',
};

const SIGNER_BADGE_VARIANT: Record<
  SignatureSignerStatus,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  pending: 'outline',
  viewed: 'secondary',
  signed: 'default',
  declined: 'destructive',
};

const INITIAL_VISIBLE = 5;

function RequestRow({ request }: { request: SignatureRequest }) {
  const cancelRequest = useCancelSignatureRequest();
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const signedCount = request.signers.filter((signer) => signer.status === 'signed').length;
  const canCancel = request.status === 'sent' || request.status === 'in_progress';

  const copyLink = async (token: string) => {
    await navigator.clipboard.writeText(buildSignUrl(token));
    setCopiedToken(token);
    toast.success('Link copiado!');
    setTimeout(() => setCopiedToken(null), 2000);
  };

  return (
    <li className="space-y-2 py-3">
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 truncate text-sm font-medium" title={request.documentName}>
          {request.documentName}
        </p>
        <div className="flex shrink-0 items-center gap-1">
          <Badge variant={REQUEST_BADGE_VARIANT[request.status]}>
            {SIGNATURE_STATUS_LABELS[request.status]}
          </Badge>
          {canCancel && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2"
              loading={cancelRequest.isPending}
              disabled={cancelRequest.isPending}
              onClick={() => setConfirmOpen(true)}
            >
              {!cancelRequest.isPending && <XCircle className="h-3.5 w-3.5" />}
              Cancelar solicitação
            </Button>
          )}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        {signedCount} de {request.signers.length}{' '}
        {request.signers.length === 1 ? 'assinou' : 'assinaram'} · criada{' '}
        {formatDistanceToNow(new Date(request.created_at), {
          addSuffix: true,
          locale: ptBR,
        })}
        {request.expires_at && (request.status === 'sent' || request.status === 'in_progress')
          ? ' · expira ' +
            formatDistanceToNow(new Date(request.expires_at), {
              locale: ptBR,
              addSuffix: true,
            })
          : ''}
      </p>
      {request.message && (
        <p className="line-clamp-2 text-sm text-muted-foreground">{request.message}</p>
      )}

      <div className="space-y-1">
        {request.signers.map((signer) => (
          <div key={signer.id} className="flex min-h-8 items-center justify-between gap-2 text-sm">
            <p className="min-w-0 truncate">
              <span className="font-medium">{signer.name ?? signer.email}</span>
              {signer.name && (
                <span className="ml-1 text-xs text-muted-foreground">{signer.email}</span>
              )}
            </p>
            <div className="flex shrink-0 items-center gap-1">
              <Badge variant={SIGNER_BADGE_VARIANT[signer.status]}>
                {SIGNER_STATUS_LABELS[signer.status]}
              </Badge>
              {signer.status !== 'signed' && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 px-2"
                  aria-label={'Copiar link de ' + signer.email}
                  onClick={() => copyLink(signer.token)}
                >
                  {copiedToken === signer.token ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
      {canCancel && (
        <AlertDialog
          open={confirmOpen}
          onOpenChange={(open) => {
            if (!open && !cancelRequest.isPending) setConfirmOpen(false);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancelar a solicitação de {request.documentName}?</AlertDialogTitle>
              <AlertDialogDescription>
                Os links enviados a {request.signers.length}{' '}
                {request.signers.length === 1 ? 'signatário deixa de' : 'signatários deixam de'}
                funcionar. Não dá para desfazer.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={cancelRequest.isPending}>Voltar</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                disabled={cancelRequest.isPending}
                onClick={(event) => {
                  event.preventDefault();
                  cancelRequest.mutate(request.id, {
                    onSuccess: () => {
                      toast.success('Solicitação cancelada');
                      setConfirmOpen(false);
                    },
                    onError: () => toast.error('Não foi possível cancelar'),
                  });
                }}
              >
                Cancelar solicitação
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </li>
  );
}

export function SignatureStatusList({ documentId }: { documentId?: string }) {
  const { data: requests, isLoading } = useSignatureRequests();
  const [showAll, setShowAll] = useState(false);

  const filtered = documentId
    ? (requests ?? []).filter((request) => request.document_id === documentId)
    : (requests ?? []);

  if (isLoading) {
    return (
      <div className="space-y-2" role="status" aria-label="Carregando assinaturas">
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!filtered.length) return null;

  const visible = showAll ? filtered : filtered.slice(0, INITIAL_VISIBLE);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <FileSignature className="h-4 w-4" />
          Assinaturas
        </CardTitle>
      </CardHeader>
      <CardContent className="pb-2">
        <ul className="-mt-3 divide-y">
          {visible.map((request) => (
            <RequestRow key={request.id} request={request} />
          ))}
        </ul>
        {filtered.length > INITIAL_VISIBLE && (
          <div className="flex justify-center border-t pt-3">
            <Button variant="outline" size="sm" onClick={() => setShowAll((value) => !value)}>
              {showAll ? 'Mostrar menos' : `Ver todas (${filtered.length})`}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default SignatureStatusList;
