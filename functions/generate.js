export async function onRequestPost(context) {
  const { request, env } = context;
  const cors = { 'Content-Type': 'application/json' };

  let body = {};
  try { body = await request.json(); } catch (e) {}
  const prompt = (body.prompt || 'geological cross-section diagram').slice(0, 480);

  if (!env.AI) {
    return new Response(JSON.stringify({ error: 'AI binding отсутствует' }),
      { status: 500, headers: cors });
  }

  const cleanPrompt = prompt +
    ', abstract isometric color-block illustration, clean flat geological strata, ' +
    'minimalist, no text, no letters, no numbers, no labels, no captions, no axis, ' +
    'no scale markers, no typography, no writing, no watermark, no signatures, no UI';

  try {
    const r = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', {
      prompt: cleanPrompt, steps: 4
    });
    if (r && r.image) {
      return new Response(JSON.stringify({
        image: r.image, model: '@cf/black-forest-labs/flux-1-schnell', size: r.image.length
      }), { headers: cors });
    }
    return new Response(JSON.stringify({ error: 'FLUX: нет поля image' }),
      { status: 500, headers: cors });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'FLUX: ' + String(e).slice(0, 200) }),
      { status: 500, headers: cors });
  }
}