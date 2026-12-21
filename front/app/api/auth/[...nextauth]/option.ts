import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import axios from "axios";

const API = process.env.API_URL;

export const option: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {},
        password: {},
      },

      async authorize(credentials) {
        try {
          const response = await axios.post(`${API}/users/signIn`, {
            email: credentials?.email,
            password: credentials?.password,
          });

          const { token, user } = response.data;

          return {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token,
          };
        } catch (error) {
          console.log(error);
          return null;
        }
      },
    }),
  ],

  pages: {
    signIn: "/sign-in",
  },

  callbacks: {
    async jwt({ user, token }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.accessToken = user.token;
      }

      return token;
    },

    async session({ token, session }) {
      if (token.sub) {
        session.user.id = token.sub;
      }

      session.user.role = token.role;
      session.accessToken = token.accessToken;
      return session;
    },
  },
};
