import React from "react";
import { Loader2, Loader2Icon, LoaderIcon } from "lucide-react";
function Loader() {
  return (
    <div className="flex items-center justify-center h-screen bg-gray-600">
      <LoaderIcon className=" size-8 animate-spin " />
    </div>
  );
}

export default Loader;
