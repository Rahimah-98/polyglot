const corsHeaders = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'POST, OPTIONS',
	'Access-Control-Allow-Headers': 'Content-Type',
};

export default {
	async fetch(request, env) {
		if (request.method === 'OPTIONS') {
			return new Response(null, {
				headers: corsHeaders,
			});
		}

		if (request.method !== 'POST') {
			return new Response(JSON.stringify({ error: 'Only POST allowed' }), {
				status: 405,
				headers: corsHeaders,
			});
		}

		try {
			const { text, language } = await request.json();
			const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					model: 'openai/gpt-oss-120b',
					temperature: 0.4,
					max_tokens: 1000,
					messages: [
						{
							role: 'system',
							content:
								'You are a polyglot translator. Translate the provided text into the requested language. Return only the translation and nothing else.',
						},
						{
							role: 'user',
							content: `Translate the following text into ${language}:\n\n${text}`,
						},
					],
				}),
			});

			const data = await response.json();

			return new Response(
				JSON.stringify({
					translation: data.choices[0].message.content,
				}),
				{
					headers: {
						...corsHeaders,
						'Content-Type': 'application/json',
					},
				},
			);
		} catch (err) {
			return new Response(
				JSON.stringify({
					error: err.message,
				}),
				{
					status: 500,
					headers: corsHeaders,
				},
			);
		}
	},
};
