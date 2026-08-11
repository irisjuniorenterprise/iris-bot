import { Component } from 'react';

// Filet de sécurité : si un bug JS casse l'app, on affiche un écran de
// secours cohérent avec la charte plutôt qu'une page blanche.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('IRIS BOT — erreur interceptée :', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="crash-screen">
          <div className="crash-screen__card">
            <h1>Une erreur inattendue s'est produite</h1>
            <p>IRIS BOT a rencontré un problème. Rechargez la page pour continuer.</p>
            <button onClick={() => window.location.reload()}>Recharger la page</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
