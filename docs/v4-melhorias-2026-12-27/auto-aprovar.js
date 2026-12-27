// Nó: Auto | aprovar
// Postagem automática: aprova a prévia sozinha e segue para o vídeo.
const p = $input.first().json;
return [{ json: { auto: { acao: 'aprovar', ref: p.ref } } }];