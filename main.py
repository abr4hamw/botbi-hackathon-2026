from fastapi import FastAPI, HTTPException
from supabase import create_client, Client
#libreria para ver las finansas de las acciones y crypto
import yfinance as yf
#libreria para el newsletter
import resend
from datetime import datetime


#__________VARIABLES________________

SUPABASE_URL = ""
SUPABASE_KEY = ""
RESEND_API_KEY = ""

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

app = FastAPI()


#______________COMUNICACION_BACK_FRONT_____________________________

from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], #Vulnerabilidad
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


#__________________RUTAS__________________________

@app.get("/")
def read_root():
    return {"mensaje": "Todo Bien"}

@app.get("/noticias")
def obtener_noticias():
    try:
        #Ordenamos las noticias a traves de la fecha mediante una consulta DB
        response = supabase.table('noticias').select("*").order('fecha_publicacion', desc=True).execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


#Top 10
@app.get("/mercados")
def obtener_mercados():
    #Etiquetas que utiliza la libreria yfinance
    acciones_tickers = ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "META", "NVDA", "TSM", "AVGO", "LLY"]
    cripto_tickers = ["BTC-USD", "ETH-USD", "BNB-USD", "SOL-USD", "XRP-USD", "ADA-USD", "DOGE-USD", "AVAX-USD", "SHIB-USD", "LINK-USD"]

    try:
        data = {"acciones": [], "criptomonedas": []}
        #Buscando informacion de Acciones en tiempo real
        print("Buscando Acciones...")
        for ticker in acciones_tickers:
            stock = yf.Ticker(ticker)
            precio = stock.info.get('currentPrice') or stock.info.get('regularMarketPreviousClose') or 0
            nombre = stock.info.get('shortName') or ticker
            data["acciones"].append({"nombre": nombre, "ticker": ticker, "precio": precio})

        #Lo mismo con Criptos
        print("Buscando Criptos...")
        for ticker in cripto_tickers:
            cripto = yf.Ticker(ticker)
            precio = cripto.info.get('currentPrice') or cripto.info.get('regularMarketPreviousClose') or 0
            nombre = cripto.info.get('shortName') or ticker
            data["criptomonedas"].append({"nombre": nombre, "ticker": ticker, "precio": precio})

        return data

    except Exception as e:
        print(f"Error mercado: {e}")
        raise HTTPException(status_code=500, detail="Error obteniendo datos financieros")
    


#______________CORREO______________________

resend.api_key = RESEND_API_KEY

@app.get("/enviar-newsletter")
def enviar_newsletter():
    try:
        #Busacamos las 10 noticias más recientes para mandar
        response = supabase.table('noticias').select("*").order('fecha_publicacion', desc=True).limit(10).execute()
        noticias = response.data

        if not noticias:
            return {"mensaje": "No hay noticias para enviar hoy."}

        #Formato del correo
        html_content = """
        <h1>📰 Botbi Daily</h1>
        <p>Lo más Top</p>
        <hr>
        """

        for noticia in noticias:
            titulo = noticia.get('titulo', 'Sin título')
            #Filtro de caracteres (resumen)
            resumen = noticia.get('contenido', '')[:200] + "..."
            link = noticia.get('url_original', '#')
            
            html_content += f"""
            <div style="margin-bottom: 20px; padding: 10px; border-left: 4px solid #0070f3; background-color: #f9f9f9;">
                <h3 style="margin: 0; color: #333;">{titulo}</h3>
                <p style="color: #666; font-size: 14px;">{resumen}</p>
                <a href="{link}" style="color: #a70eed; text-decoration: none; font-weight: bold;">Leer fuente original →</a>
            </div>
            """
        
        html_content += "<hr><p>Hackathon Botbi 2026</p>"

        #Se envia el correo
        email_params = {
            "from": "Botbi AI <onboarding@resend.dev>",
            #Al ser una cuenta gratuita, utilizo el mismo correo de la cuenta de resend
            "to": [""], 
            "subject": f"Noticias Inteligentes del {datetime.now().strftime('%d/%m/%Y')}",
            "html": html_content
        }

        r = resend.Emails.send(email_params)
        print(f"Correo enviado: {r}")

        return {"mensaje": "Correo enviado con éxito", "id_envio": r}

    except Exception as e:
        print(f"Error enviando correo: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    
    
#______________SUSCRIPCIONES______________________

@app.post("/suscribirse")
def suscribirse(email: str):
    print(f"📝 NUEVO SUSCRIPTOR CAPTURADO: {email}")
    
    # resend.Contacts.create({
    #     "email": email,
    #     "audience_id": "aud_12345",
    #     "first_name": "Usuario",
    #     "unsubscribed": False
    # })

    return {
        "mensaje": "¡Gracias por suscribirte!",
        "detalle": f"Hemos enviado un correo de confirmación a {email}"
    }