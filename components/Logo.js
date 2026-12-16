import Image from "next/image";

export default function Logo() {
  return (
    <Image
      className="brand-mark"
      src="/logo-md.png"
      alt=""
      width={480}
      height={269}
      aria-hidden="true"
    />
  );
}
