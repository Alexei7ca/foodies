import { useParams } from 'react-router-dom';

export default function UserPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <section className="container" style={{ paddingBlock: '40px' }}>
      <h2>PROFILE</h2>
      <p>User ID: {id}</p>
    </section>
  );
}
