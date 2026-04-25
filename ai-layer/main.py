from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import score, risk, dispute

app = FastAPI(title="TrustChain AI Layer")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(score.router, prefix="/score", tags=["score"])
app.include_router(risk.router, prefix="/risk", tags=["risk"])
app.include_router(dispute.router, prefix="/dispute", tags=["dispute"])

@app.get("/")
async def root():
    return {"message": "TrustChain AI Layer is online"}
