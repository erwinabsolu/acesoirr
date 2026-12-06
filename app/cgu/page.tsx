import { PASS } from '@/lib/constantes';

export const metadata = { title: 'Conditions générales | acesoirr' };

export default function CGU() {
  return (
    <main className="narrow tunnel stack">
      <h1>Conditions générales d&apos;utilisation</h1>

      <h2 style={{ fontSize: 22, marginTop: 28 }}>1. Le service</h2>
      <p>
        acesoirr met en relation des entreprises qui veulent communiquer et des communicants indépendants (vidéastes, monteurs,
        community managers, photographes, graphistes). acesoirr n&apos;est pas partie aux prestations conclues entre eux&nbsp;: le
        commande, la réalisation et le paiement de la prestation se font directement entre l&apos;entreprise et le communicant.
      </p>

      <h2 style={{ fontSize: 22, marginTop: 28 }}>2. Communicants</h2>
      <p>
        L&apos;inscription et la publication d&apos;une annonce sont gratuites, sans commission. Le communicant fixe librement ses tarifs
        et garantit l&apos;exactitude de son annonce. Une annonce trompeuse peut être retirée.
      </p>

      <h2 style={{ fontSize: 22, marginTop: 28 }}>3. {PASS.nom}</h2>
      <p>
        Pour contacter des communicants, l&apos;entreprise souscrit le {PASS.nom}&nbsp;: un abonnement de {PASS.prixAffiche} par mois,
        payé par carte via Stripe. Il permet de contacter autant de communicants que souhaité pendant sa durée. Il ne comprend pas
        le prix des prestations.
      </p>
      <p>
        L&apos;abonnement est <strong>renouvelé automatiquement chaque mois</strong>, sans engagement. Il se résilie à tout moment
        depuis «&nbsp;Mon espace&nbsp;», bouton «&nbsp;Gérer ou résilier mon abonnement&nbsp;»&nbsp;: le Pass reste actif jusqu&apos;à la fin
        du mois déjà payé, puis n&apos;est plus prélevé.
      </p>

      <h2 style={{ fontSize: 22, marginTop: 28 }}>4. Coordonnées et messages</h2>
      <p>
        Les coordonnées de chacun ne sont transmises qu&apos;une fois la demande acceptée par le communicant. Avant cela, les
        messages ne peuvent pas contenir de téléphone, d&apos;email ni de lien.
      </p>

      <h2 style={{ fontSize: 22, marginTop: 28 }}>5. Avis</h2>
      <p>Seule une entreprise dont la demande a été acceptée peut laisser un avis sur le communicant concerné.</p>

      <h2 style={{ fontSize: 22, marginTop: 28 }}>6. Données personnelles</h2>
      <p>
        Les données saisies servent uniquement à la mise en relation et à la gestion du compte. Elles sont hébergées par Supabase
        (Union européenne) et les paiements sont traités par Stripe. Chacun peut demander l&apos;accès, la correction ou la
        suppression de ses données en écrivant à acesoirr.
      </p>
    </main>
  );
}
