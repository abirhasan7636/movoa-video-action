# Movoa AI Video Generator Action

Unlimited AI video generator with sound: on paid plans the tenth take of a shot costs what the first did, and your first clip is free to make right now. Use this GitHub Action in CI workflows to render text-to-video clips or [turn photo into video AI](https://movoa.ai/video/photo-to-video) assets with native synchronized audio through Movoa's hosted Remote MCP endpoint (`https://movoa.ai/api/mcp`).

## Quick Start

```yaml
name: Render Product Clip
on:
  workflow_dispatch:

jobs:
  video:
    runs-on: ubuntu-latest
    steps:
      - name: Generate video with sound
        id: clip
        uses: abirhasan7636/movoa-video-action@v1.0.0
        with:
          api-key: ${{ secrets.MOVOA_API_KEY }}
          prompt: "Close-up tracking shot of a ceramic coffee mug on a sunlit desk, gentle morning steam rising, subtle cafe ambience."
          model: minimax-h3
          duration: 5
          resolution: 480p
          aspect-ratio: "16:9"
      - run: echo "Video URL: ${{ steps.clip.outputs.video-url }}"
```

## Animate a Still Photo (Photo-to-Video)

Pass a public HTTPS `image-url` input to [turn photo into video AI](https://movoa.ai/video/photo-to-video) directly inside automated asset pipelines:

```yaml
      - uses: abirhasan7636/movoa-video-action@v1.0.0
        with:
          api-key: ${{ secrets.MOVOA_API_KEY }}
          image-url: "https://example.com/product-still.jpg"
          prompt: "Slow push-in camera reveal with warm studio room tone."
          model: seedance-2-fast
          duration: 6
          resolution: 720p
```

## Inputs

| Input | Required | Default | Description |
|---|---|---|---|
| `api-key` | Yes | — | Movoa API key from your account settings |
| `prompt` | Yes | — | Scene, camera motion, and audio description |
| `model` | No | `minimax-h3` | `minimax-h3`, `seedance-2-5`, `veo-3-1-fast`, `seedance-2`, `seedance-2-fast`, `seedance-2-mini` |
| `image-url` | No | `""` | Public HTTPS opening-frame photo URL |
| `duration` | No | `5` | Clip duration in seconds |
| `resolution` | No | `480p` | `480p`, `720p`, or `768p` depending on model |
| `aspect-ratio` | No | `16:9` | `16:9`, `9:16`, or `1:1` |
| `poll` | No | `true` | Poll `check_status` until the final video URL is ready |

## Links

- Website: https://movoa.ai/
- Photo to Video: [turn photo into video AI](https://movoa.ai/video/photo-to-video)
- Remote MCP Setup: https://movoa.ai/mcp
- Plans & Pricing: https://movoa.ai/pricing

## License

MIT
