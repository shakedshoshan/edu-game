import { NextApiRequest, NextApiResponse } from 'next';
import { initLtiProvider } from '@/lib/lti/lti-handler';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const lti = await initLtiProvider();

    // Use lti.app (the Express app) as the handler
    // We can use lti.app(req, res) directly because Next.js Pages Router
    // provides req/res objects that are extensions of Node.js IncomingMessage/ServerResponse
    return lti.app(req, res);
  } catch (error) {
    console.error('LTI Provider Error:', error);
    return res.status(500).json({ error: 'Internal Server Error', details: (error as any).message });
  }
}

export const config = {
  api: {
    bodyParser: false, // Required for LTI form-urlencoded POST requests
  },
};
