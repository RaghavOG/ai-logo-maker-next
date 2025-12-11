import { Blocks } from "lucide-react";

function Footer() {
  return (
    <footer className="relative border-t border-gray-200 mt-auto bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-600">
            <Blocks className="size-5 text-blue-600" />
            <span className="font-medium">Developed with 🫶 by Raghav Singla</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="https://github.com/RaghavOG" target="_blank" className="text-gray-500 hover:text-blue-600 transition-colors font-medium">
              Github
            </a>
            <a href="https://www.linkedin.com/in/singlaraghav" target="_blank" className="text-gray-500 hover:text-blue-600 transition-colors font-medium">
              LinkedIn
            </a>
            <a href="mailto:04raghavsingla28@gmail.com" target="_blank" className="text-gray-500 hover:text-blue-600 transition-colors font-medium">
              Mail
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
export default Footer;