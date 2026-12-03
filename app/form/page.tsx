"use client";

import { useRouter } from "next/navigation";
import MagazineForm from "@/components/MagazineForm";
import { DEFAULT_PARAMS, STORAGE_KEY } from "@/types/magazine";
import type { MagazineParams } from "@/types/magazine";
import { useState } from "react";

export default function FormPage() {
  const router = useRouter();
  const [navigating, setNavigating] = useState(false);

  const handleGenerate = (params: MagazineParams) => {
    setNavigating(true);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(params));
    router.push("/result");
  };

  return (
    <main className="min-h-screen p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-3xl text-center mb-8">
        <h1 className="text-4xl md:text-6xl font-montserrat italic font-black text-outline uppercase mb-2">
          АНКЕТА БУДУЩЕГО НОМЕРА
        </h1>
        <p className="text-white/70 italic">Одиннадцать страниц анкеты — и у редакции появляется весь материал</p>
      </div>

      <div className="w-full max-w-4xl">
        <MagazineForm
          initialParams={DEFAULT_PARAMS}
          onGenerate={handleGenerate}
          loading={navigating}
        />
      </div>
    </main>
  );
}