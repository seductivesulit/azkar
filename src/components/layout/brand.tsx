import Image from "next/image";
export const COPYRIGHT = "© 2026 Global Halal Supply Chain Limited HK. All rights reserved.";
export function BrandMark({ className = "size-9" }: { className?: string }) {
  return (
    <Image
      src="/brand/azkar-icon.png"
      alt=""
      width={256}
      height={256}
      className={"rounded-lg object-contain shrink-0 " + className}
      priority
    />
  );
}
export function BrandLockup() {
  return (
    <span className="flex items-center gap-3">
      <BrandMark className="size-11" />
      <span className="flex flex-col">
        <span className="font-serif text-xl font-semibold tracking-[.18em]">AZKAR</span>
        <span className="text-[10px] font-medium uppercase tracking-[.12em] opacity-70">
          Halal assurance workspace
        </span>
      </span>
    </span>
  );
}
