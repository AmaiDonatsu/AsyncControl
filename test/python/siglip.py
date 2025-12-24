from PIL import Image
import requests
from transformers import AutoProcessor, AutoModel
import torch

# 1. Cargamos modelo y procesador
device = "cuda" if torch.cuda.is_available() else "cpu"
model_name = "google/siglip-so400m-patch14-384"

model = AutoModel.from_pretrained(model_name).to(device)
processor = AutoProcessor.from_pretrained(model_name)

# 2. Preparamos la imagen y los textos
url = "https://i2.wp.com/earthnworld.com/wp-content/uploads/2017/04/Pomeranian-1.jpg?ssl=1" # Son unos gatos
image = Image.open(requests.get(url, stream=True).raw)
texts = ["dog", "cat", "a photo of a happy dog", "a photo of a sad cat"]

# 3. Procesamiento (Aquí ocurre la magia multimodal)
inputs = processor(text=texts, images=image, return_tensors="pt", padding=True).to(device)

with torch.no_grad():
    outputs = model(**inputs)
    
# 4. Cálculo de probabilidad (Softmax para convertir logs en porcentajes)
logits_per_image = outputs.logits_per_image
probs = torch.sigmoid(logits_per_image) # SigLIP usa Sigmoid, no Softmax como CLIP

print(f"Resultados del Match:")
for i, text in enumerate(texts):
    print(f"'{text}': {probs[0][i].item():.4f}")