// Kullanıcının baş harfini renkli bir daire içinde gösterir.
// Kullanım: <Avatar name="Ali" color="#0f766e" size={32} />
export default function Avatar({ name = '?', color = '#0f766e', size = 32 }) {
  const initial = name.trim().charAt(0).toLocaleUpperCase('tr-TR') || '?';
  return (
    <span
      className="avatar"
      style={{ backgroundColor: color, width: size, height: size, fontSize: size * 0.45 }}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
