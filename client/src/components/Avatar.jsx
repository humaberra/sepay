// Kullanıcının baş harflerini renkli bir daire içinde gösterir.
// Kullanım: <Avatar name="Hüma Berra" color="#0f766e" size={32} />
export default function Avatar({ name = '', color = '#0f766e', size = 32 }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toLocaleUpperCase('tr-TR'))
    .join('');

  return (
    <span
      title={name}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        color: '#fff',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.4,
        fontWeight: 700,
        flexShrink: 0,
      }}
    >
      {initials || '?'}
    </span>
  );
}
