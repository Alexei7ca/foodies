import { useParams } from 'react-router-dom';

export default function RecipePage() {
  const { id } = useParams<{ id: string }>();

  // TODO(recipe page): replace the placeholder with shared primitives
  // from components/ui — PathInfo (breadcrumb), MainTitle and SubTitle.
  return (
    <section className="container" style={{ paddingBlock: '40px' }}>
      <h2>Recipe Details</h2>
      <p>Recipe ID: {id}</p>
    </section>
  );
}
