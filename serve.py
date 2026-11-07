"""
LostCall - Serveur Local & Lanceur Automatique
Lance un serveur HTTP léger et ouvre l'application dans votre navigateur par défaut.
"""
import http.server
import socketserver
import webbrowser
import os
import sys

PORT = 8080

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        # Affiche uniquement les requêtes principales
        sys.stderr.write(f"[{self.log_date_time_string()}] {format % args}\n")

def main():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    print("=" * 60)
    print(" 🚀 LostCall - Mini Carnet de Secours Imprimable")
    print("=" * 60)
    print(f" Serveur local actif sur : http://localhost:{PORT}")
    print(" Ouvrez cette adresse dans votre navigateur si la page")
    print(" ne s'ouvre pas automatiquement.")
    print(" Appuyez sur Ctrl+C pour arrêter le serveur.")
    print("=" * 60)
    
    # Tentative d'ouverture automatique du navigateur
    try:
        webbrowser.open(f"http://localhost:{PORT}")
    except Exception as e:
        print(f"Note: ouverture automatique du navigateur non disponible ({e})")

    with socketserver.TCPServer(("", PORT), QuietHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nArrêt du serveur LostCall.")

if __name__ == "__main__":
    main()
