# RTX 3090（24GB）开源图生 3D 微服务部署说明

本服务将单张 Q 版角色参考图（如头顶小橘子的萌兽立绘）直接转为带 PBR 贴图的 `.glb` 3D 模型，供映创工作台 **3D 精模展台（`glb_showcase`）** 与 **办公室小剧场（`cartoon_office`）** 直接加载。

## 推荐部署方式（部署于现有 `10.10.1.84` RTX 3090 节点）

### 1. 安装开源引擎（推荐 Hunyuan3D-2，Q 版盲盒/动物角色还原度最高）

```powershell
conda create -n hy3d python=3.10 -y
conda activate hy3d
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
git clone https://github.com/Tencent/Hunyuan3D-2.git C:\opt\Hunyuan3D-2
cd C:\opt\Hunyuan3D-2
pip install -r requirements.txt
pip install fastapi uvicorn python-multipart pillow
```

### 2. 启动 HTTP 服务（端口 `8196`）

```powershell
set IMAGE3D_BACKEND=hunyuan3d2
set IMAGE3D_PORT=8196
python C:\opt\image3d-service\server.py
```

### 3. 在映创主站 `deploy/.env.docker` 启用

三选一配置即可（主站 `image3d_client.py` 按序自动识别）：

```env
# 方案 A（推荐）：本地 RTX 3090 零推理成本
IMAGE3D_SERVER_URL=http://10.10.1.84:8196

# 方案 B：云端 Tripo3D v2（对 Q 版盲盒建模精度极高，免运维）
# TRIPO_API_KEY=tsk_xxxx

# 方案 C：云端 Meshy v1
# MESHY_API_KEY=msy_xxxx
```

重启主站 `api` 容器后，工作台「参考图转 3D 角色」弹窗会自动识别在线状态并一键生成 `.glb`。
