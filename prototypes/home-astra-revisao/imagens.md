# Origem das imagens

## Equipe e reconhecimento

A fotografia da equipe no palco vem da [publicação da Semog sobre o G20 Condo](https://www.semog.com.br/blog/g20-superlogica-next-2026). A capa do artigo em [content/blog](../../content/blog/g20-superlogica-next-2026.mdx) indica o [WebP original](https://qvxlkovrxfqigeaopvui.supabase.co/storage/v1/object/public/media/g20-next-2026-02.webp). [content/media.ts](../../content/media.ts) confirma a identificação e as dimensões. Preservamos o enquadramento completo, a placa, as pessoas, os textos e as marcas da fotografia.

| Arquivo | Dimensões | Bytes | Processo |
| --- | --- | --- | --- |
| Original | 1600 × 900 | 149.692 | SHA-256 `2863c4db5372096924c5a1d9d810ac422677607dea0bfe01a7320f1d026ecb7b` |
| `g20.webp` | 1328 × 747 | 116.766 | `cwebp -resize 1328 747 -q 86 -m 6` |
| `g20-736.webp` | 736 × 414 | 51.858 | `cwebp -resize 736 414 -q 84 -m 6` |

Não foi localizado um selo oficial separado no pacote de mídia. Os documentos do Semog One usam o [logo azul original](../../public/email/semog-logo-azul.png) e texto de demonstração em HTML. A capa e o rodapé usam o [logo claro original](../../public/semog-logo-light.svg).

## Arquitetura conceitual

As três imagens de arquitetura são ilustrativas. Foram criadas para a primeira proposta em 16/12/2026 com a ferramenta nativa `image_gen`. A fachada diurna e a entrada ao entardecer partiram de texto. A imagem noturna usou a fachada diurna como referência. O edifício é fictício. Essas imagens não retratam cliente, obra ou endereço da Semog. A nova rodada retirou as duas maquetes e não gerou fotos adicionais.

O diretório local de origem no Mac é `~/.codex/generated_images/01a28048-b547-7a01-ab3c-e34b2f5b5826/`. O pacote leva os WebP finais, convertidos por `cwebp` com método 6. Os identificadores e hashes abaixo permitem conferir os PNG locais sem distribuí-los no site. Os blocos preservam os pedidos originais enviados à ferramenta.

## Fachada ao sol

- Arquivo principal em `prototypes/home-astra/assets/varandas-dia.webp` com qualidade 86.
- Variante de 1.000 px com qualidade 82.
- Original `exec-9ed40993-7336-4504-bc0d-541a66f97108.png`
- SHA-256 do PNG original `0768e78d14831d627a9b8e3714f3efee103a0f6bacc3211dd9c756a30cf08541`

```text
Use case: ads-marketing, photorealistic-natural. Create a single premium full-bleed architectural photograph for a Brazilian website masthead. Landscape wide 16:9, absolutely NO writing, no text, no logo, no interface, no collage. A breathtaking very CLOSE low-angle photograph looking up the staggered, softly curved balconies of ONE magnificent contemporary tropical Brazilian apartment building, catching the last golden hour light in coastal Recife. Strong graphic, tactile and sculptural. Deep SLATE COBALT BLUE completely clear atmospheric sky, rich dark ultramarine especially at upper left. Composition is very asymmetric by design: a completely vacant expanse of rich, dark, clear cobalt sky fills the left 54% from top to bottom for future white typography. No other buildings, no ground, no horizon. Keep the top 15% of the image open sky too. The tall dramatic building occupies the RIGHT 46% and bleeds off the RIGHT AND BOTTOM edges. A decisive angular diagonal receding perspective, the topmost corner is near (74% across, 15% down), reaching leftward as floors get larger towards the bottom. The ornament is in proportion, light, materiality, depth and rhythm. 7-9 visible floors of thick sculpted creamy ivory concrete horizontal slabs with generous asymmetrical sweeping curved corners, sunlit edges, with beautiful deep shadows under the eaves, warm honey-toned hardwood slat soffits, vertical terracotta louver screens, delicate dark bronze railings, warm glass sliding doors, elegant floor to ceiling windows. In select balconies, lush tropical plantings spilling over crisp edges, sun catching the leaves, a palm peeking from lower right, signs of real life. Clean architect-designed proportions, exquisite framing. Shot on a professional architectural camera, a clear windless day, polarizing filter, pin sharp detail with natural contrast, subtle film grain, intense lateral warm sun from the left, velvety shadows, vibrant cobalt and honey, sophisticated and hopeful; not an over-smoothed CGI render. No people, no signage, no borders, no mountains, no sun disc, no birds, no clouds, no text. Keep left half deep rich blue, empty to the very bottom.
```

## Fachada à noite

- Arquivo principal em `prototypes/home-astra/assets/varandas-noite.webp` com qualidade 84.
- Variante de 1.000 px com qualidade 82.
- Original `exec-6988aaed-c598-4e84-a2e9-c8c64269a0dc.png`
- SHA-256 do PNG original `37c2eb6105ad8e718c153101dc555c62614929aaeb043d56dc9ad094b0176a84`

```text
Use case: lighting-weather. EXACT NIGHT RELIGHT of the supplied photograph. Absolutely lock composition, lens, camera position, geometry and every edge for a precise day-to-night crossfade. Same wide aspect, identical frame. Make it a luxurious Brazilian coastal blue hour, 7:30pm, with velvet deep, almost black midnight navy clear dark sky, natural soft moonlit blue shadows and delightful warm glowing interiors. Remove all sunlight. Subtle, warm recessed downlights in balcony soffits shine on the plants, a few apartments have beautiful honey-colored lamps on, others are in shadow. Keep readable blue-toned structural edges and elegant nuanced contrast. Every slab, window, railing, plant, palm frond in exactly the same place. Keep left half empty. No stars, moon, sun, flare, people, ground, text, logo, UI, borders, or new objects. Naturalistic premium architecture magazine photograph.
```

## Entrada ao entardecer

A chamada final usa uma imagem inédita da entrada de um condomínio fictício. A cena não identifica clientes ou endereços. Apenas a capa usa as duas versões das varandas. Nenhuma imagem do fechamento participa da alternância entre dia e noite.

- Arquivo principal em `prototypes/home-astra/assets/entrada.webp`, 1902 × 827, qualidade 82.
- Em telas de até 740 px, `entrada-840.webp` usa o recorte de 1062 × 827 a partir de (840, 0), redimensionado para 840 px de largura, qualidade 80.
- Original `exec-9016401d-6208-468a-b11e-183ad0129b43.png`
- SHA-256 do PNG original `da00e86ab31a17498054a6dbd41688c23bd9f2b7abd2ef7942ac94a73c5f83f5`

```text
Use case: ads-marketing, photorealistic-natural. A cinematic architectural photograph at eye level from just outside the entrance of a contemporary luxury apartment condominium in coastal Recife, Brazil. Very wide panoramic landscape image, ratio 2.3:1 for a full width website footer, no graphics, no typography. The photo is an intimate, welcoming view of the pedestrian entrance at blue hour. Strongly asymmetric composition. LEFT 48% should be deep dark midnight navy inky unlit negative space with only the subtle faint texture of an architectural wall in deep blue shadow and a few plant silhouettes near the bottom, so that white text can later go over it. Nothing bright at all on the left. At the RIGHT a dramatically cantilevered modernist entrance canopy of warm ivory concrete with a glowing deeply recessed Brazilian wood slatted soffit and slender elegant recessed lights. Tall slender glass entry doors in bronze frames with warm inviting amber-lit lobby behind them, a light travertine wall and glimpses of interior plants. A tactile pale stone paved path gently curves from the bottom center to the front doors on the right, flanked by layered lush tropical plants, palms, monstera, a few discreet warm garden lights. Show the entrance at human scale, framed by a small piece of deep cobalt twilight sky and palm leaves in the upper right. The entrance axis and key focus must be near 75% of the image width and vertically centered, always keep the full doorway and overhang legible at the right. Genuine luxury architecture photography, immaculate material detailing, soft real shadows, natural warm light reflections on the textured stone, powerful contrast, restrained elegance, photorealistic. Camera perpendicular to the ground, straight verticals. No people or cars, no towers, no balconies, no swimming pool, no text or signage or logos, no readable building numbers, no stickers, no borders, no watermark. Do not center the entrance. Left half deliberately quiet and very dark navy.
```
