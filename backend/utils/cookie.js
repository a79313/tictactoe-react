import dotenv from 'dotenv';
dotenv.config();

const path = process.env.COOKIE_PATH || '/';

const isProd = process.env.NODE_ENV === 'production';

const generateCookie = (token, cookieName) => {
  return `${cookieName}=${token}; Path=${path}; Max-Age=${24 * 60 * 60}; HttpOnly; SameSite=Lax${
    isProd ? '; Secure' : ''
  }`;
};

const removeCookie = (cookieName) => {
  return `${cookieName}=; Path=${path}; Max-Age=0; HttpOnly; SameSite=Lax${
    isProd ? '; Secure' : ''
  }`;
};

export { generateCookie, removeCookie };
