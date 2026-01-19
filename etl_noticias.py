import feedparser
import google.generativeai as genai
from supabase import create_client, Client
from datetime import datetime, timedelta
import time
#Automatización
#import schedule
import resend

#Keys
SUPABASE_URL = ""
SUPABASE_KEY = ""
GEMINI_API_KEY = ""
RESEND_API_KEY = ""

#Configuracion de IA
genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel('gemini-2.5-flash')

# Configuracion de DB
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
resend.api_key = RESEND_API_KEY

#Fuentes externas de las noricias
RSS_URLS = {
    "Tecnología": "http://feeds.bbci.co.uk/news/technology/rss.xml",
    "Negocios": "http://feeds.bbci.co.uk/news/business/rss.xml"
}

#Reescripcion de la noticia
def reescribir_noticia(texto_original):
    prompt = f"""
    Eres un periodista de tecnología experto.
    Tu tarea es analizar el texto original y generar dos elementos:
    
    1. Un TÍTULO NUEVO: Debe ser llamativo, que atraiga la atención (clickbait ético) y resuma la noticia.
    2. El ARTÍCULO REESCRITO: Debe ser original, informativo, en español neutro y sin inventar datos.

    REGLA DE FORMATO (ESTRICTA):
    Debes entregar la respuesta usando "|||" como separador entre el título y el contenido.
    Ejemplo: Titulo Impactante ||| Contenido de la noticia...

    NOTA: Al darme la respuesta NO me digas "Aquí esta", "Entendido", ni pongas comillas al inicio. 
    Empieza DIRECTAMENTE con el título, luego el separador ||| y luego el texto.
    
    Texto original:
    {texto_original}
    """
    
    try:
        response = model.generate_content(prompt)
        texto_generado = response.text
        
        #Separar el título del contenido
        if "|||" in texto_generado:
            partes = texto_generado.split("|||")
            titulo_nuevo = partes[0].strip()
            contenido_nuevo = partes[1].strip()
            return titulo_nuevo, contenido_nuevo
        else:
            return "Noticia Tech del Día", texto_generado
            
    except Exception as e:
        print(f"Error con la IA: {e}")
        return None, None

#Funcion para eliminar los datos y no sobrecargar la tabla
def limpiar_datos_viejos():
    print("Iniciando limpieza de base de datos...")
    try:
        now = datetime.now().isoformat()
        supabase.table('noticias').delete().lte('fecha_publicacion', now).execute()
        print("Completado")
    except Exception as e:
        print(f"Error (puede que la tabla ya esté vacía): {e}")


#Funcion para los correos automaticos
def enviar_resumen_masivo():
    print("\n Iniciando envío de Newsletter...")
    #misma lógica para seleccionar solamente las 10 más recientes al correo
    try:
        response = supabase.table('noticias').select("*").order('fecha_publicacion', desc=True).limit(10).execute()
        noticias = response.data

        if not noticias:
            print("No hay noticias para enviar.")
            return

        #Funcion para cuiando haya más correos
        lista_correos = [""] 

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

        #Para mandar a todo los correos
        for email in lista_correos:
            email_params = {
                "from": "Botbi AI <onboarding@resend.dev>",
                "to": [email],
                "subject": f"Botbi: {datetime.now().strftime('%d/%m')}",
                "html": html_content
            }
            resend.Emails.send(email_params)
            print(f"✅ Correo enviado a: {email}")

    except Exception as e:
        print(f"Error enviando correos: {e}")


def procesar_feed():
    print("INICIANDO PROCESO AUTOMÁTICO")
    
    limpiar_datos_viejos()
    
    for categoria, url in RSS_URLS.items():
        print(f"Leyendo fuente: {categoria}...")
        feed = feedparser.parse(url)
        
        #Numero de noticias del topico a seleccionar
        for entry in feed.entries[:5]: 
            titulo_original = entry.title
            link = entry.link
            contenido_base = entry.get('summary', entry.get('description', ''))
            
            print(f"Procesando noticia original: {titulo_original}")
            
            #Utilizamos la IA para reescribir la noticia
            titulo_ia, contenido_ia = reescribir_noticia(contenido_base)
            
            #Guardamos la información en la DB
            if titulo_ia and contenido_ia:
                data = {
                    "titulo": titulo_ia,
                    "contenido": contenido_ia,
                    "categoria": categoria,
                    "fecha_publicacion": datetime.now().isoformat(),
                    "url_original": link
                }
                
                try:
                    supabase.table('noticias').insert(data).execute()
                    print(f"Guardado: {titulo_ia}")
                except Exception as e:
                    print(f"Error guardando en DB: {e}")
            
            time.sleep(2) #Evitamos saturación

    #enviar_resumen_masivo()

    print("Tarea terminada. Esperando al siguiente ciclo...")

if __name__ == "__main__":

    procesar_feed()
    #schedule.every().day.at("09:00").do(procesar_feed())

    #while True:
    #    schedule.run_pending()
    #    time.sleep(60)