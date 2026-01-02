export default function AvatarUploader({ onUploaded }) {
  async function uploadAvatar(file) {
    const fd = new FormData();
    fd.append('avatar', file);

    const res = await fetch('http://localhost:3001/api/users/me/avatar', {
      method: 'POST',
      credentials: 'include',
      body: fd,
    });

    if (!res.ok) {
      console.error('Avatar upload failed');
      return;
    }

    const data = await res.json();
    onUploaded(data.avatarUrl);
  }

  return (
    <input
      type="file"
      accept="image/*"
      onChange={e => e.target.files && uploadAvatar(e.target.files[0])}
    />
  );
}
