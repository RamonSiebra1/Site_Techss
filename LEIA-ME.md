# Site TECHSS: guia rápido

Site de página única, em português e inglês, feito só com HTML, CSS e JS. O único arquivo PHP é o `contato.php`, que envia o formulário.

```
index.html              página
contato.php             envio do formulário (PHP)
.htaccess               HTTPS, cache e redirecionamento das URLs antigas
assets/css/style.css    visual
assets/js/i18n.js       textos em inglês (o português fica no index.html)
assets/js/main.js       menu, idioma, abas e formulário
assets/js/blueprint.js  animação provisória do hero
assets/img/             logo para fundo escuro, favicon e imagem de compartilhamento
assets/video/           coloque aqui o hero.mp4
```

---

## 1. Vídeo do hero

Salve o vídeo como **`assets/video/hero.mp4`**. Se tiver também uma versão `hero.webm`, coloque na mesma pasta. O site detecta o vídeo e troca a animação por ele, sem precisar mexer no código. Sem o vídeo, a animação blueprint continua no lugar.

### Prompt (Veo / Kling / Runway), em inglês

```
Cinematic technical blueprint animation on a deep navy-black background (#05090F)
with a faint blue engineering grid. A generic modern semi-automatic pistol, drawn
only in thin glowing blue (#2F7BFF) and silver-white wireframe lines, like a CAD
exploded-view drawing. It starts fully assembled in side profile, then slowly
disassembles into an exploded view: the slide lifts up, the barrel floats out,
the recoil spring slides forward, the magazine drops down, small pins drift apart,
all parts aligned along precise axes with thin dimension lines and leader lines
appearing. Slow, smooth, weightless motion, subtle camera dolly and slight 3/4
rotation. Soft blue glow, light scan line sweeping across. Then the parts
reassemble to the starting position for a seamless loop. Weapon positioned in the
right half of the frame, left third kept dark and empty. No text, no logos, no
people, no hands, no fire, no smoke. Clean, minimal, high-end defense-tech
aesthetic. 16:9, 1080p.
```

Dicas:
- Gere entre 8 e 10 segundos. O vídeo precisa terminar como começou para o loop não dar pulo.
- Se o gerador escrever letras ou números na tela, reforce "no text".
- O terço esquerdo precisa ficar escuro e vazio, porque o título fica ali.

### Versão clara (`index-claro.html`)
Na versão clara, o vídeo é **`assets/video/hero-claro.mp4`**. Use o mesmo prompt acima, trocando o início por:

```
Clean technical blueprint animation on a light off-white paper background (#F4F6F9)
with a faint light-blue engineering grid. A generic modern semi-automatic pistol
drawn only in thin navy (#0A1A33) and blue (#1A5FD6) line art, like a CAD
exploded-view drawing...
```

O restante do prompt continua igual. O terço esquerdo precisa ficar claro e vazio.

### Escolhendo a versão
- **Escura:** `index.html` + `style.css`.
- **Clara:** `index-claro.html` + `style.css` + `claro.css`.
Quando decidir pela clara, apague o `index.html` e renomeie o `index-claro.html` para `index.html`. O vídeo continua com o nome `hero-claro.mp4`.

### Antes de subir, comprima o vídeo
O ideal é ficar com **menos de 6 MB**, 1920×1080, sem áudio. Pelo HandBrake: H.264, RF 26 a 28 e áudio desligado. Ou pelo ffmpeg:

```
ffmpeg -i original.mp4 -an -vf "scale=1920:-2" -c:v libx264 -preset veryfast -crf 27 -movflags +faststart hero.mp4
```

---

## 2. Deploy na Locaweb

1. **Backup:** no painel da Locaweb, baixe uma cópia do WordPress atual, com os arquivos e o banco de dados.
2. Acesse a hospedagem por FTP (FileZilla) ou pelo Gerenciador de Arquivos do painel e abra a pasta **`public_html`**.
3. Mova os arquivos do WordPress para uma subpasta, por exemplo `public_html/_wp_antigo/`, ou apague-os depois de conferir o backup.
4. Envie **todo o conteúdo** desta pasta para dentro de `public_html`, incluindo o `.htaccess`, que é um arquivo oculto. No FileZilla, ative a opção para mostrar arquivos ocultos.
5. Abra https://techss.com.br e confira:
   - se o vídeo ou a animação aparecem;
   - se o botão PT/EN troca o idioma;
   - se o formulário envia. Faça um teste e confira se a mensagem chegou em comercial@techss.com.br.

### Formulário
- O `contato.php` envia para **comercial@techss.com.br**. Para trocar o destino, altere `$DESTINO` no início do arquivo.
- Na Locaweb, o remetente (`$REMETENTE`) precisa ser uma caixa de e-mail **que exista** no domínio techss.com.br. Se o envio falhar, crie essa caixa no painel ou use uma que já exista.
- O site precisa estar com PHP ativo. Os planos de hospedagem da Locaweb já vêm com PHP ativo.

### URLs antigas
`/inicio`, `/home` e `/contato` redirecionam para a página nova. Os links antigos do blog vão dar erro 404. Se o blog for voltar no futuro, ele pode ficar em um subdomínio, como blog.techss.com.br.

---

## 3. Foto do túnel balístico
Salve a foto como **`assets/img/tunel.jpg`**. Ela aparece no lugar do desenho na seção do túnel, nas versões clara e escura. Sem a foto, o desenho continua.
- O formato é horizontal, na proporção de mais ou menos 16:9. A foto é cortada automaticamente para caber no espaço.
- Use 1600 px de largura, em JPG com menos de 400 KB.

## 4. Como editar textos
- **Português:** edite direto no `index.html`.
- **Inglês:** edite em `assets/js/i18n.js`. A chave é o valor do `data-i18n` do elemento no HTML.
- **Normas:** ficam nas listas `<ul>` da seção "Áreas de ensaio" no `index.html`. Os nomes das normas são iguais nos dois idiomas.
