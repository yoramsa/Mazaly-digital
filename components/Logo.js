import Image from "next/image";

export default function Logo() {
  return (
    <Image
      className="brand-mark"
      src="/logo-md.webp"
      alt=""
      width={240}
      height={135}
      aria-hidden="true"
    />
  );
}
