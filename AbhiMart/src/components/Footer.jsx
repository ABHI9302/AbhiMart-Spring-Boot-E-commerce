// FIX: file was empty, but App.jsx imports it -> build error (no default export).
export default function Footer() {
  return (
    <footer className="bg-[#088178] text-white text-center py-6 mt-10">
      © {new Date().getFullYear()} AbhiMart. All rights reserved.
    </footer>
  );
}
