import { Provider as lti } from 'ltijs';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

let ltiProvider: any;

export const initLtiProvider = async () => {
  if (ltiProvider) return ltiProvider;

  ltiProvider = lti;

  // Configuration for LTI 1.3
  // NOTE: ltijs requires a MongoDB database by default for its internal state (nonces, tokens, etc.)
  const dbUrl = process.env.LTI_DATABASE_URL || 'mongodb://localhost/ltijs';

  await ltiProvider.setup(
    process.env.LTI_KEY || 'LTI_SECRET_KEY',
    {
      url: dbUrl,
    },
    {
      appRoute: '/game',
      loginRoute: '/api/lti/login',
      keysetRoute: '/api/lti/keyset',
      cookies: {
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'None',
      },
      devMode: process.env.NODE_ENV !== 'production',
    }
  );

  // Set lti launch callback
  ltiProvider.onConnect(async (token: any, req: any, res: any) => {
    const { user, roles, platformContext } = token;
    const userId = user;
    const name = token.userInfo?.name || 'LTI User';
    const courseId = platformContext?.context?.id || 'default_course';

    console.log('LTI Launch Successful for user:', name);

    return res.redirect(`/game?user_id=${userId}&course_id=${courseId}&name=${encodeURIComponent(name)}`);
  });

  // Sample platform registration for Moodle (ORT)
  // You should configure this with real values from Moodle
  try {
    await ltiProvider.registerPlatform({
      url: process.env.MOODLE_URL || 'https://moodle.ort.org.il',
      name: 'ORT Moodle',
      clientId: 'YOUR_CLIENT_ID', // Replace with real Client ID from Moodle
      authenticationEndpoint: `${process.env.MOODLE_URL || 'https://moodle.ort.org.il'}/mod/lti/auth.php`,
      accesstokenEndpoint: `${process.env.MOODLE_URL || 'https://moodle.ort.org.il'}/mod/lti/token.php`,
      authConfig: { method: 'JWK_SET', key: `${process.env.MOODLE_URL || 'https://moodle.ort.org.il'}/mod/lti/certs.php` }
    });
    console.log('Registered ORT Moodle platform');
  } catch (err) {
    console.log('Platform already registered or failed to register');
  }

  return ltiProvider;
};

export default ltiProvider;
