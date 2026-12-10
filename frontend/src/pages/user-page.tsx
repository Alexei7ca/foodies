import { useParams } from 'react-router-dom';
import { MainTitle } from '../components/main-title/main-title';
import { PathInfo } from '../components/path-info';

export default function UserPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <section className="container" style={{ paddingBlock: '40px' }}>
      <PathInfo title={"profile"}></PathInfo> {/*uppercase modified by path-info.module.css*/}
      <MainTitle>PROFILE</MainTitle>
      <p>User ID: {id}</p>
    </section>
  );
}
