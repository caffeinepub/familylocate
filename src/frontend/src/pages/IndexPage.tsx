import { Layout } from "../components/Layout";

/**
 * IndexPage — never renders (redirected via beforeLoad to /share with session ID).
 * Stub to satisfy router type requirements.
 */
export default function IndexPage() {
  return (
    <Layout>
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    </Layout>
  );
}
