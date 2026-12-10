import { MainTitle, PathInfo } from '../components/ui';

export default function AddRecipePage() {
  return (
    <section className="container" style={{ paddingBlock: '40px' }}>
      <PathInfo title={"add recipe"}></PathInfo>  {/* uppercase modified by path-info.module.css*/}
      <MainTitle>ADD RECIPE</MainTitle>

    </section>
  );
}
