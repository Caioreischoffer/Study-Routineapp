# Vídeos dos alongamentos

Gera `public/movimentos/*.mp4` e `.webp`: uma pessoa em 3D fazendo cada alongamento, em loop.

- `clips.py`: um movimento por item (poses, câmera, objetos). É aqui que se corrige uma postura.
- `engine.py`: esqueleto, apoio de mãos e pés, e a pele. `body.py`: carrega o corpo. `view.html`: desenha com three.js.
- `make.py --sheet gato-camelo` cria uma prévia em `/tmp/sheet.png`; sem `--sheet`, grava o vídeo.

Precisa de Python com numpy, scipy, Pillow e Playwright, do ffmpeg, do Chrome e de duas pastas externas:
`MPFB` = `src/mpfb/data/` de https://github.com/makehumancommunity/mpfb2 e `THREE` = `node_modules/three/build/`.

O corpo é o modelo base do MakeHuman, em domínio público (CC0). Os movimentos foram feitos aqui, a partir das instruções de `content/mobility.ts`.
Os vídeos mostram o lado esquerdo; o app espelha para o direito.
