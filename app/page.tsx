export default function Home() {
  return (
    <div className="flex h-screen items-center justify-center bg-gray-900 text-white">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-6">Anjali AI</h1>
        <p className="text-gray-400 mb-6">Your personal AI companion</p>

        <a
          href="/signup"
          className="bg-blue-600 px-6 py-2 rounded-lg mr-3 hover:bg-blue-500"
        >
          Signup
        </a>
        <a
          href="/login"
          className="bg-gray-700 px-6 py-2 rounded-lg hover:bg-gray-600"
        >
          Login
        </a>
      </div>
    </div>
  );
}
