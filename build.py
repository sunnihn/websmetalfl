import re
css=open('style.css').read()
js=''.join(open(f).read()+'\n' for f in ['data.js','engine.js','ui1.js','ui2.js','ui3.js','qr.js','ui5a.js','ui5b.js','ui5c.js','ui4.js'])
head='''<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MetaFlow: Intelligent Material Recovery &amp; Decision Support System</title>
<meta name="claude:search" content="Prototipe dasbor interaktif MetaFlow untuk pemilahan dan pemulihan material limbah elektronik. Bisa membuka 17 halaman (termasuk Integrated Control Tower) (overview, batch, identifikasi material, keputusan routing, simulasi kejadian diskrit, neraca massa, kontrol mutu, laporan), mengubah skenario S0 sampai S4 dan menjalankan simulasi sendiri. Tampilan dasbor manufaktur industri bernuansa hijau-putih; mirip MES atau dasbor OEE.">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>'''+css+'''</style></head><body><div id="root"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.2.0/umd/react-dom.production.min.js"></script>
<script>
'''+js+'''
</script></body></html>'''
open('index.html','w').write(head);print(len(head))
