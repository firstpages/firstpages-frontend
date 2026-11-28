# 청첩장 커플 일러스트 v1

이 문서는 이전 제작 기록이에요. 현재 앱은 [승인된 손그림 흑백10종](../../../public/images/template-samples/monochrome-v2/README.md)을 사용하며, 아래 이전 이미지 파일은 제거했어요. 제작 당시의 프롬프트는 기록으로 유지해요.

제작일: 2026-10-28
도구: 내장 `image_gen` (`imagegen` 스킬), CLI/API 미사용.

기존 일러스트의 가는 갈색 선·부드러운 아이보리/베이지 음영·단순한 눈과 미소를 기준으로 만든 신규 6종. 원본은 알파 채널을 포함한 PNG이며, 인물·소품 전체가 보이도록 `object-fit: contain`으로 사용한다. 드레스·얼굴·리본·꽃의 원본 색상을 유지한다.

제작 당시 참고 원본(현재 제거됨): `public/images/template-samples/formal-standing.png`, `public/images/template-samples/casual-walk.png`.

| 디자인 | 이전 프로젝트 파일 (현재 제거됨) | 크기 |
| --- | --- | --- |
| 꽃 아치 | `public/images/template-illustrations/v1/garden-arch.png` | 1122 × 1402 |
| 리본 부케 | `public/images/template-illustrations/v1/ribbon-waltz.png` | 1122 × 1402 |
| 같이 쓰는 우산 | `public/images/template-illustrations/v1/shared-umbrella.png` | 1122 × 1402 |
| 자전거 산책 | `public/images/template-illustrations/v1/bicycle-stroll.png` | 1536 × 1024 |
| 둘만의 피크닉 | `public/images/template-illustrations/v1/picnic-promise.png` | 1536 × 1024 |
| 한복의 약속 | `public/images/template-illustrations/v1/hanbok-vow.png` | 1122 × 1402 |

묶음 파일은 로컬 제작 결과물 폴더에 보관해요.

## 최종 제작 프롬프트

입력 원본 2장은 스타일·캐릭터 참고로 사용했다. 아래는 선택한 각 결과물을 생성한 전체 프롬프트다.

### 꽃 아치 — garden-arch

```text
Use case: illustration-story.
Asset type: a standalone transparent PNG wedding-couple illustration for Korean mobile wedding invitation templates.
Create a NEW companion variant of the reference illustrations. Input image 1 and image 2 are style/character reference only, not a layout to duplicate. Preserve their recognizable gentle hand-drawn editorial style: thin dark-brown outlines, smooth delicate ivory/beige shading, subtly textured colored-pencil/digital washes, small black oval eyes, tiny smiles and soft blush, natural slender adult proportions. Keep the same appealing young adult East Asian couple, black-haired groom and long brown-haired bride. Do not turn them into photorealistic faces, 3D mascots, chibi children, heavy anime, or loose blotchy watercolor.
Composition: one coherent scene of exactly two adults, all heads, hands, clothing hems, shoes and all props entirely inside the canvas with at least 7% breathing room; center the complete silhouette. Refined small-scale details and readable silhouettes for invitation cards. No lettering, logo, watermark, border, mockup, collage, UI, or additional people. Clothing stays softly colored and the white dress is opaque. Use a genuinely transparent alpha background, including spaces between bodies, limbs and props; no white rectangle, checkerboard drawing, environmental background, horizon or broad ground shadow.
Scene: a light, airy asymmetrical garden wedding arch with delicate white blossoms, a few soft peach roses, and sage green leaves. Beneath it the couple faces slightly toward one another, holding hands with easy natural posture. Groom wears a softly tailored muted slate-blue suit and ivory shirt, bride a modest ivory A-line wedding gown with fine sheer sleeves and low updo with a small ivory bow. She holds a small cream-and-peach bouquet in her free hand at her side. Keep the arch slender and airy, blossoms distinct from their faces, enough openness to see both figures. Full-body portrait composition, fine warm romantic linework; not a full garden landscape.
```

### 리본 부케 — ribbon-waltz

```text
Use case: illustration-story.
Asset type: a standalone transparent PNG wedding-couple illustration for Korean mobile wedding invitation templates.
Create a NEW companion variant of the reference illustrations. Input image 1 and image 2 are style/character reference only, not a layout to duplicate. Preserve their recognizable gentle hand-drawn editorial style: thin dark-brown outlines, smooth delicate ivory/beige shading, subtly textured colored-pencil/digital washes, small black oval eyes, tiny smiles and soft blush, natural slender adult proportions. Keep the same appealing young adult East Asian couple, black-haired groom and long brown-haired bride. Do not turn them into photorealistic faces, 3D mascots, chibi children, heavy anime, or loose blotchy watercolor.
Composition: one coherent scene of exactly two adults, all heads, hands, clothing hems, shoes and all props entirely inside the canvas with at least 7% breathing room; center the complete silhouette. Refined small-scale details and readable silhouettes for invitation cards. No lettering, logo, watermark, border, mockup, collage, UI, or additional people. Clothing stays softly colored and the white dress is opaque. Use a genuinely transparent alpha background, including spaces between bodies, limbs and props; no white rectangle, checkerboard drawing, environmental background, horizon or broad ground shadow.
Scene: an intimate little first-dance moment with a light flowing ribbon bouquet. The groom in a warm taupe suit and open-collar ivory shirt gently raises one hand holding the bride's hand as she turns gracefully beside him. The bride wears an ivory tea-length dress with softly flared skirt and delicate ballet flats; her free hand carries a loose white-and-soft-pink flower bouquet with long muted blush silk ribbons. Her brown hair is gathered in a low ponytail with a narrow bow. Both smile at each other, full bodies visible. The small raised linked hands are anatomically clear; skirt and ribbons give a gentle sense of movement, with only a few tiny petals. Isolated couple, no arch, no setting.
```

### 같이 쓰는 우산 — shared-umbrella

```text
Use case: illustration-story.
Asset type: a standalone transparent PNG wedding-couple illustration for Korean mobile wedding invitation templates.
Create a NEW companion variant of the reference illustrations. Input image 1 and image 2 are style/character reference only, not a layout to duplicate. Preserve their recognizable gentle hand-drawn editorial style: thin dark-brown outlines, smooth delicate ivory/beige shading, subtly textured colored-pencil/digital washes, small black oval eyes, tiny smiles and soft blush, natural slender adult proportions. Keep the same appealing young adult East Asian couple, black-haired groom and long brown-haired bride. Do not turn them into photorealistic faces, 3D mascots, chibi children, heavy anime, or loose blotchy watercolor.
Composition: one coherent scene of exactly two adults, all heads, hands, clothing hems, shoes and all props entirely inside the canvas with at least 7% breathing room; center the complete silhouette. Refined small-scale details and readable silhouettes for invitation cards. No lettering, logo, watermark, border, mockup, collage, UI, or additional people. Clothing stays softly colored and the white dress is opaque. Use a genuinely transparent alpha background, including spaces between bodies, limbs and props; no white rectangle, checkerboard drawing, environmental background, horizon or broad ground shadow.
Scene: a quiet sweet couple standing close together under one pale powder-blue umbrella. The groom wears a cream lightweight jacket, ivory shirt and charcoal trousers with loafers; he holds the single umbrella handle naturally in one hand. The bride wears a simple long ivory dress with softly scalloped collar, long brown hair tied halfway with an ivory ribbon, and holds a small white tulip bouquet in both hands near her waist. They look gently at each other. Show the whole open umbrella, straight central shaft, natural hand grip, both full bodies and shoes. A few sparse stylized raindrops may sit near the umbrella edges only, no rain curtain, no puddle, no landscape. Portrait composition with a large clear transparent area around the full silhouette.
```

### 자전거 산책 — bicycle-stroll

```text
Use case: illustration-story.
Asset type: a standalone transparent PNG wedding-couple illustration for Korean mobile wedding invitation templates.
Create a NEW companion variant of the reference illustrations. Input image 1 and image 2 are style/character reference only, not a layout to duplicate. Preserve their recognizable gentle hand-drawn editorial style: thin dark-brown outlines, smooth delicate ivory/beige shading, subtly textured colored-pencil/digital washes, small black oval eyes, tiny smiles and soft blush, natural slender adult proportions. Keep the same appealing young adult East Asian couple, black-haired groom and long brown-haired bride. Do not turn them into photorealistic faces, 3D mascots, chibi children, heavy anime, or loose blotchy watercolor.
Composition: one coherent scene of exactly two adults, all heads, hands, clothing hems, shoes and all props entirely inside the canvas with at least 7% breathing room; center the complete silhouette. Refined small-scale details and readable silhouettes for invitation cards. No lettering, logo, watermark, border, mockup, collage, UI, or additional people. Clothing stays softly colored and the white dress is opaque. Use a genuinely transparent alpha background, including spaces between bodies, limbs and props; no white rectangle, checkerboard drawing, environmental background, horizon or broad ground shadow.
Scene: a couple strolling side by side while wheeling one charming vintage city bicycle, not riding it. Groom in a pale sage button-down shirt with rolled sleeves, cream trousers and simple white canvas shoes; bride in an ivory midi dress with short puff sleeves, a small straw hat tied with a ribbon and beige flats. Groom holds the bicycle handlebar with one hand; bride walks beside him, her hand gently around his free arm. The bicycle is warm ivory with a small woven front basket containing white daisies and a few peach blossoms. Two wheels, one handlebar, simple believable bicycle geometry. Show all of both people and the whole bicycle, and separate their legs clearly from the bicycle frame. Wide horizontal composition; no road, no scenic backdrop, no ground plane.
```

### 둘만의 피크닉 — picnic-promise

```text
Use case: illustration-story.
Asset type: a standalone transparent PNG wedding-couple illustration for Korean mobile wedding invitation templates.
Create a NEW companion variant of the reference illustrations. Input image 1 and image 2 are style/character reference only, not a layout to duplicate. Preserve their recognizable gentle hand-drawn editorial style: thin dark-brown outlines, smooth delicate ivory/beige shading, subtly textured colored-pencil/digital washes, small black oval eyes, tiny smiles and soft blush, natural slender adult proportions. Keep the same appealing young adult East Asian couple, black-haired groom and long brown-haired bride. Do not turn them into photorealistic faces, 3D mascots, chibi children, heavy anime, or loose blotchy watercolor.
Composition: one coherent scene of exactly two adults, all heads, hands, clothing hems, shoes and all props entirely inside the canvas with at least 7% breathing room; center the complete silhouette. Refined small-scale details and readable silhouettes for invitation cards. No lettering, logo, watermark, border, mockup, collage, UI, or additional people. Clothing stays softly colored and the white dress is opaque. Use a genuinely transparent alpha background, including spaces between bodies, limbs and props; no white rectangle, checkerboard drawing, environmental background, horizon or broad ground shadow.
Scene: an affectionate couple sitting side by side on one small subtly checked ivory-and-beige picnic blanket. Groom in a soft cream knit cardigan over an ivory shirt and warm gray trousers, bride in a softly draped ivory dress and small ribbon in her long brown hair. They turn toward one another and laugh softly. Their hands rest naturally on their own knees; keep the relaxed seated anatomy and visible feet simple and correct. A small wicker picnic basket and a loose bunch of white cosmos with muted apricot accents rest at one side of the blanket. All figures and blanket corners completely visible. A wide, low horizontal composition with ample clear alpha above and around it, no grass, tree, field or landscape.
```

### 한복의 약속 — hanbok-vow

```text
Use case: illustration-story.
Asset type: a standalone transparent PNG wedding-couple illustration for Korean mobile wedding invitation templates.
Create a NEW companion variant of the reference illustrations. Input image 1 and image 2 are style/character reference only, not a layout to duplicate. Preserve their recognizable gentle hand-drawn editorial style: thin dark-brown outlines, smooth delicate ivory/beige shading, subtly textured colored-pencil/digital washes, small black oval eyes, tiny smiles and soft blush, natural slender adult proportions. Keep the same appealing young adult East Asian couple, black-haired groom and long brown-haired bride. Do not turn them into photorealistic faces, 3D mascots, chibi children, heavy anime, or loose blotchy watercolor.
Composition: one coherent scene of exactly two adults, all heads, hands, clothing hems, shoes and all props entirely inside the canvas with at least 7% breathing room; center the complete silhouette. Refined small-scale details and readable silhouettes for invitation cards. No lettering, logo, watermark, border, mockup, collage, UI, or additional people. Clothing stays softly colored and the white dress is opaque. Use a genuinely transparent alpha background, including spaces between bodies, limbs and props; no white rectangle, checkerboard drawing, environmental background, horizon or broad ground shadow.
Scene: a poised modern Korean wedding portrait of the same couple wearing refined pastel hanbok. Groom wears an ivory jeogori, a muted powder-blue long sleeveless baeja vest, softly rounded cream baji trousers and understated white traditional shoes. Bride wears a pale blush jeogori with delicate ivory collar and long ivory chima skirt with graceful opaque folds, her brown hair in a tidy low chignon with a small restrained floral hairpin. Both stand full-length side by side, holding hands gently at the center. The bride's free hand holds a tiny loose white wildflower bouquet with a muted pink ribbon. Show the hanbok construction and ties delicately and plausibly without ornate royal costume, crowns or hats. Calm frontal portrait, both smiling warmly, airy composition and all footwear visible.
```
