LUMYN PLAY — pacote de preparação Cloudflare Pages

Conteúdo:
- index.html: interface original preservada; credenciais removidas do código público.
- functions/api/[[path]].js: proxy Pages Functions que gera a assinatura no servidor.

IMPORTANTE — NÃO PUBLICAR AINDA:
1) O fornecedor configurado no projeto usa http://api.movtv.co.mz. A ligação do Cloudflare até esse servidor é HTTP, não cifrada. Portanto, ainda não é possível prometer proteção total do tráfego até à API. É necessário o fornecedor disponibilizar HTTPS.
2) Antes de publicar, configurar no Cloudflare Pages > Settings > Variables and Secrets:
   API_MSISDN = valor do número configurado no projeto original
   API_SECRET = segredo configurado no projeto original
   API_DEVICE_ID = identificador configurado no projeto original
   API_KEY = chave configurada no projeto original
   Marcar todos como secrets quando a interface permitir.
3) O upload simples de ficheiros estáticos no painel não executa Pages Functions em todos os fluxos. Publicar este diretório por integração Git ou Wrangler, para incluir /functions.
4) A chave que estava no HTML já foi exposta no backup partilhado. Removê-la do HTML protege contra novas exposições, mas não invalida cópias anteriores.
5) O projeto Android ainda precisa de alteração na WebView para abrir o domínio Pages, permitir apenas esse domínio, manter a bridge Android.downloadVideo e bloquear navegação externa. Isso não pode ser feito apenas pelo HTML; exige editar e recompilar o projeto Sketchware.

Não existe publicação automática feita por este pacote. A publicação requer acesso à conta Cloudflare do proprietário.
