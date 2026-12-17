var TPOST=(()=>{var D=Object.defineProperty;var $=Object.getOwnPropertyDescriptor;var ee=Object.getOwnPropertyNames;var te=Object.prototype.hasOwnProperty;var re=(n,t)=>{for(var r in t)D(n,r,{get:t[r],enumerable:!0})},oe=(n,t,r,s)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of ee(t))!te.call(n,a)&&a!==r&&D(n,a,{get:()=>t[a],enumerable:!(s=$(t,a))||s.enumerable});return n};var ae=n=>oe(D({},"__esModule",{value:!0}),n);var ne={};re(ne,{EffectComposer:()=>B,OutputPass:()=>G,RenderPass:()=>b,UnrealBloomPass:()=>S});var e=globalThis.THREE,U=e.ACESFilmicToneMapping,le=e.AddEquation,ce=e.AddOperation,ue=e.AdditiveAnimationBlendMode,N=e.AdditiveBlending,I=e.AgXToneMapping,he=e.AlphaFormat,xe=e.AlwaysCompare,me=e.AlwaysDepth,fe=e.AlwaysStencilFunc,de=e.AmbientLight,ge=e.AnimationAction,Ce=e.AnimationClip,Te=e.AnimationLoader,_e=e.AnimationMixer,Se=e.AnimationObjectGroup,Me=e.AnimationUtils,Ae=e.ArcCurve,Fe=e.ArrayCamera,ve=e.ArrowHelper,Re=e.AttachedBindMode,Be=e.Audio,be=e.AudioAnalyser,Ge=e.AudioContext,ye=e.AudioListener,Le=e.AudioLoader,De=e.AxesHelper,Ee=e.BackSide,Pe=e.BasicDepthPacking,Ue=e.BasicShadowMap,Ne=e.BatchedMesh,Ie=e.BezierInterpolant,we=e.Bone,Oe=e.BooleanKeyframeTrack,He=e.Box2,Ve=e.Box3,ke=e.Box3Helper,We=e.BoxGeometry,ze=e.BoxHelper,Qe=e.BufferAttribute,w=e.BufferGeometry,qe=e.BufferGeometryLoader,Ke=e.ByteType,Xe=e.Cache,je=e.Camera,Ze=e.CameraHelper,Ye=e.CanvasTexture,Je=e.CapsuleGeometry,$e=e.CatmullRomCurve3,O=e.CineonToneMapping,et=e.CircleGeometry,tt=e.ClampToEdgeWrapping,rt=e.Clock,f=e.Color,ot=e.ColorKeyframeTrack,H=e.ColorManagement,at=e.Compatibility,st=e.CompressedArrayTexture,it=e.CompressedCubeTexture,nt=e.CompressedTexture,pt=e.CompressedTextureLoader,lt=e.ConeGeometry,ct=e.ConstantAlphaFactor,ut=e.ConstantColorFactor,ht=e.Controls,xt=e.CubeCamera,mt=e.CubeDepthTexture,ft=e.CubeReflectionMapping,dt=e.CubeRefractionMapping,gt=e.CubeTexture,Ct=e.CubeTextureLoader,Tt=e.CubeUVReflectionMapping,_t=e.CubicBezierCurve,St=e.CubicBezierCurve3,Mt=e.CubicInterpolant,At=e.CullFaceBack,Ft=e.CullFaceFront,vt=e.CullFaceFrontBack,Rt=e.CullFaceNone,Bt=e.Curve,bt=e.CurvePath,Gt=e.CustomBlending,V=e.CustomToneMapping,yt=e.CylinderGeometry,Lt=e.Cylindrical,Dt=e.Data3DTexture,Et=e.DataArrayTexture,Pt=e.DataTexture,Ut=e.DataTextureLoader,Nt=e.DataUtils,It=e.DecrementStencilOp,wt=e.DecrementWrapStencilOp,Ot=e.DefaultLoadingManager,Ht=e.DepthFormat,Vt=e.DepthStencilFormat,kt=e.DepthTexture,Wt=e.DetachedBindMode,zt=e.DirectionalLight,Qt=e.DirectionalLightHelper,qt=e.DiscreteInterpolant,Kt=e.DodecahedronGeometry,Xt=e.DoubleSide,jt=e.DstAlphaFactor,Zt=e.DstColorFactor,Yt=e.DynamicCopyUsage,Jt=e.DynamicDrawUsage,$t=e.DynamicReadUsage,er=e.EdgesGeometry,tr=e.EllipseCurve,rr=e.EqualCompare,or=e.EqualDepth,ar=e.EqualStencilFunc,sr=e.EquirectangularReflectionMapping,ir=e.EquirectangularRefractionMapping,nr=e.Euler,pr=e.EventDispatcher,lr=e.ExternalTexture,cr=e.ExtrudeGeometry,ur=e.FileLoader,hr=e.Float16BufferAttribute,E=e.Float32BufferAttribute,xr=e.FloatType,mr=e.Fog,fr=e.FogExp2,dr=e.FramebufferTexture,gr=e.FrontSide,Cr=e.Frustum,Tr=e.FrustumArray,_r=e.GLBufferAttribute,Sr=e.GLSL1,Mr=e.GLSL3,Ar=e.GreaterCompare,Fr=e.GreaterDepth,vr=e.GreaterEqualCompare,Rr=e.GreaterEqualDepth,Br=e.GreaterEqualStencilFunc,br=e.GreaterStencilFunc,Gr=e.GridHelper,yr=e.Group,Lr=e.HTMLTexture,g=e.HalfFloatType,Dr=e.HemisphereLight,Er=e.HemisphereLightHelper,Pr=e.IcosahedronGeometry,Ur=e.ImageBitmapLoader,Nr=e.ImageLoader,Ir=e.ImageUtils,wr=e.IncrementStencilOp,Or=e.IncrementWrapStencilOp,Hr=e.InstancedBufferAttribute,Vr=e.InstancedBufferGeometry,kr=e.InstancedInterleavedBuffer,Wr=e.InstancedMesh,zr=e.Int16BufferAttribute,Qr=e.Int32BufferAttribute,qr=e.Int8BufferAttribute,Kr=e.IntType,Xr=e.InterleavedBuffer,jr=e.InterleavedBufferAttribute,Zr=e.Interpolant,Yr=e.InterpolateBezier,Jr=e.InterpolateDiscrete,$r=e.InterpolateLinear,eo=e.InterpolateSmooth,to=e.InterpolationSamplingMode,ro=e.InterpolationSamplingType,oo=e.InvertStencilOp,ao=e.KeepStencilOp,so=e.KeyframeTrack,io=e.LOD,no=e.LatheGeometry,po=e.Layers,lo=e.LessCompare,co=e.LessDepth,uo=e.LessEqualCompare,ho=e.LessEqualDepth,xo=e.LessEqualStencilFunc,mo=e.LessStencilFunc,fo=e.Light,go=e.LightProbe,Co=e.LightShadow,To=e.Line,_o=e.Line3,So=e.LineBasicMaterial,Mo=e.LineCurve,Ao=e.LineCurve3,Fo=e.LineDashedMaterial,vo=e.LineLoop,Ro=e.LineSegments,Bo=e.LinearFilter,bo=e.LinearInterpolant,Go=e.LinearMipMapLinearFilter,yo=e.LinearMipMapNearestFilter,Lo=e.LinearMipmapLinearFilter,Do=e.LinearMipmapNearestFilter,Eo=e.LinearSRGBColorSpace,k=e.LinearToneMapping,Po=e.LinearTransfer,Uo=e.Loader,No=e.LoaderUtils,Io=e.LoadingManager,wo=e.LoopOnce,Oo=e.LoopPingPong,Ho=e.LoopRepeat,Vo=e.MOUSE,ko=e.Material,Wo=e.MaterialBlending,zo=e.MaterialLoader,Qo=e.MathUtils,qo=e.Matrix2,Ko=e.Matrix3,Xo=e.Matrix4,jo=e.MaxEquation,W=e.Mesh,z=e.MeshBasicMaterial,Zo=e.MeshDepthMaterial,Yo=e.MeshDistanceMaterial,Jo=e.MeshLambertMaterial,$o=e.MeshMatcapMaterial,ea=e.MeshNormalMaterial,ta=e.MeshPhongMaterial,ra=e.MeshPhysicalMaterial,oa=e.MeshStandardMaterial,aa=e.MeshToonMaterial,sa=e.MinEquation,ia=e.MirroredRepeatWrapping,na=e.MixOperation,pa=e.MultiplyBlending,la=e.MultiplyOperation,ca=e.NearestFilter,ua=e.NearestMipMapLinearFilter,ha=e.NearestMipMapNearestFilter,xa=e.NearestMipmapLinearFilter,ma=e.NearestMipmapNearestFilter,Q=e.NeutralToneMapping,fa=e.NeverCompare,da=e.NeverDepth,ga=e.NeverStencilFunc,q=e.NoBlending,Ca=e.NoColorSpace,Ta=e.NoNormalPacking,_a=e.NoToneMapping,Sa=e.NormalAnimationBlendMode,Ma=e.NormalBlending,Aa=e.NormalGAPacking,Fa=e.NormalRGPacking,va=e.NotEqualCompare,Ra=e.NotEqualDepth,Ba=e.NotEqualStencilFunc,ba=e.NumberKeyframeTrack,Ga=e.Object3D,ya=e.ObjectLoader,La=e.ObjectSpaceNormalMap,Da=e.OctahedronGeometry,Ea=e.OneFactor,Pa=e.OneMinusConstantAlphaFactor,Ua=e.OneMinusConstantColorFactor,Na=e.OneMinusDstAlphaFactor,Ia=e.OneMinusDstColorFactor,wa=e.OneMinusSrcAlphaFactor,Oa=e.OneMinusSrcColorFactor,K=e.OrthographicCamera,Ha=e.PCFShadowMap,Va=e.PCFSoftShadowMap,ka=e.PMREMGenerator,Wa=e.Path,za=e.PerspectiveCamera,Qa=e.Plane,qa=e.PlaneGeometry,Ka=e.PlaneHelper,Xa=e.PointLight,ja=e.PointLightHelper,Za=e.Points,Ya=e.PointsMaterial,Ja=e.PolarGridHelper,$a=e.PolyhedronGeometry,es=e.PositionalAudio,ts=e.PropertyBinding,rs=e.PropertyMixer,os=e.QuadraticBezierCurve,as=e.QuadraticBezierCurve3,ss=e.Quaternion,is=e.QuaternionKeyframeTrack,ns=e.QuaternionLinearInterpolant,ps=e.R11_EAC_Format,ls=e.RED_GREEN_RGTC2_Format,cs=e.RED_RGTC1_Format,us=e.REVISION,hs=e.RG11_EAC_Format,xs=e.RGBADepthPacking,ms=e.RGBAFormat,fs=e.RGBAIntegerFormat,ds=e.RGBA_ASTC_10x10_Format,gs=e.RGBA_ASTC_10x5_Format,Cs=e.RGBA_ASTC_10x6_Format,Ts=e.RGBA_ASTC_10x8_Format,_s=e.RGBA_ASTC_12x10_Format,Ss=e.RGBA_ASTC_12x12_Format,Ms=e.RGBA_ASTC_4x4_Format,As=e.RGBA_ASTC_5x4_Format,Fs=e.RGBA_ASTC_5x5_Format,vs=e.RGBA_ASTC_6x5_Format,Rs=e.RGBA_ASTC_6x6_Format,Bs=e.RGBA_ASTC_8x5_Format,bs=e.RGBA_ASTC_8x6_Format,Gs=e.RGBA_ASTC_8x8_Format,ys=e.RGBA_BPTC_Format,Ls=e.RGBA_ETC2_EAC_Format,Ds=e.RGBA_PVRTC_2BPPV1_Format,Es=e.RGBA_PVRTC_4BPPV1_Format,Ps=e.RGBA_S3TC_DXT1_Format,Us=e.RGBA_S3TC_DXT3_Format,Ns=e.RGBA_S3TC_DXT5_Format,Is=e.RGBDepthPacking,ws=e.RGBFormat,Os=e.RGBIntegerFormat,Hs=e.RGB_BPTC_SIGNED_Format,Vs=e.RGB_BPTC_UNSIGNED_Format,ks=e.RGB_ETC1_Format,Ws=e.RGB_ETC2_Format,zs=e.RGB_PVRTC_2BPPV1_Format,Qs=e.RGB_PVRTC_4BPPV1_Format,qs=e.RGB_S3TC_DXT1_Format,Ks=e.RGDepthPacking,Xs=e.RGFormat,js=e.RGIntegerFormat,X=e.RawShaderMaterial,Zs=e.Ray,Ys=e.Raycaster,Js=e.RectAreaLight,$s=e.RedFormat,ei=e.RedIntegerFormat,j=e.ReinhardToneMapping,ti=e.RenderObjectRefreshType,ri=e.RenderTarget,oi=e.RenderTarget3D,ai=e.RepeatWrapping,si=e.ReplaceStencilOp,ii=e.ReverseSubtractEquation,ni=e.RingGeometry,pi=e.SIGNED_R11_EAC_Format,li=e.SIGNED_RED_GREEN_RGTC2_Format,ci=e.SIGNED_RED_RGTC1_Format,ui=e.SIGNED_RG11_EAC_Format,hi=e.SRGBColorSpace,Z=e.SRGBTransfer,xi=e.Scene,mi=e.ShaderChunk,fi=e.ShaderLib,x=e.ShaderMaterial,di=e.ShadowMaterial,gi=e.Shape,Ci=e.ShapeGeometry,Ti=e.ShapePath,_i=e.ShapeUtils,Si=e.ShortType,Mi=e.Skeleton,Ai=e.SkeletonHelper,Fi=e.SkinnedMesh,vi=e.Source,Ri=e.Sphere,Bi=e.SphereGeometry,bi=e.Spherical,Gi=e.SphericalHarmonics3,yi=e.SplineCurve,Li=e.SpotLight,Di=e.SpotLightHelper,Ei=e.Sprite,Pi=e.SpriteMaterial,Ui=e.SrcAlphaFactor,Ni=e.SrcAlphaSaturateFactor,Ii=e.SrcColorFactor,wi=e.StaticCopyUsage,Oi=e.StaticDrawUsage,Hi=e.StaticReadUsage,Vi=e.StereoCamera,ki=e.StreamCopyUsage,Wi=e.StreamDrawUsage,zi=e.StreamReadUsage,Qi=e.StringKeyframeTrack,qi=e.SubtractEquation,Ki=e.SubtractiveBlending,Xi=e.TOUCH,ji=e.TangentSpaceNormalMap,Zi=e.TetrahedronGeometry,Yi=e.Texture,Ji=e.TextureLoader,$i=e.TextureSource,en=e.TextureUtils,Y=e.Timer,tn=e.TimestampQuery,rn=e.TorusGeometry,on=e.TorusKnotGeometry,an=e.Triangle,sn=e.TriangleFanDrawMode,nn=e.TriangleStripDrawMode,pn=e.TrianglesDrawMode,ln=e.TubeGeometry,cn=e.UVMapping,un=e.Uint16BufferAttribute,hn=e.Uint32BufferAttribute,xn=e.Uint8BufferAttribute,mn=e.Uint8ClampedBufferAttribute,fn=e.Uniform,dn=e.UniformsGroup,gn=e.UniformsLib,d=e.UniformsUtils,Cn=e.UnsignedByteType,Tn=e.UnsignedInt101111Type,_n=e.UnsignedInt248Type,Sn=e.UnsignedInt5999Type,Mn=e.UnsignedIntType,An=e.UnsignedShort4444Type,Fn=e.UnsignedShort5551Type,vn=e.UnsignedShortType,Rn=e.VSMShadowMap,u=e.Vector2,C=e.Vector3,Bn=e.Vector4,bn=e.VectorKeyframeTrack,Gn=e.VideoFrameTexture,yn=e.VideoTexture,Ln=e.WebGL3DRenderTarget,Dn=e.WebGLArrayRenderTarget,En=e.WebGLCoordinateSystem,Pn=e.WebGLCubeRenderTarget,T=e.WebGLRenderTarget,Un=e.WebGLRenderer,Nn=e.WebGLUtils,In=e.WebGPUCoordinateSystem,wn=e.WebXRController,On=e.WireframeGeometry,Hn=e.WrapAroundEnding,Vn=e.ZeroCurvatureEnding,kn=e.ZeroFactor,Wn=e.ZeroSlopeEnding,zn=e.ZeroStencilOp,Qn=e.createCanvasElement,qn=e.error,Kn=e.getConsoleFunction,Xn=e.log,jn=e.setConsoleFunction,Zn=e.warn,Yn=e.warnOnce;var _={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var c=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},se=new K(-1,1,1,-1,0,1),P=class extends w{constructor(){super(),this.setAttribute("position",new E([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new E([0,2,0,0,2,0],2))}},ie=new P,m=class{constructor(t){this._mesh=new W(ie,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,se)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var v=class extends c{constructor(t,r="tDiffuse"){super(),this.textureID=r,this.uniforms=null,this.material=null,t instanceof x?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=d.clone(t.uniforms),this.material=new x({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new m(this.material)}render(t,r,s){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=s.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var M=class extends c{constructor(t,r){super(),this.scene=t,this.camera=r,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,r,s){let a=t.getContext(),o=t.state;o.buffers.color.setMask(!1),o.buffers.depth.setMask(!1),o.buffers.color.setLocked(!0),o.buffers.depth.setLocked(!0);let i,l;this.inverse?(i=0,l=1):(i=1,l=0),o.buffers.stencil.setTest(!0),o.buffers.stencil.setOp(a.REPLACE,a.REPLACE,a.REPLACE),o.buffers.stencil.setFunc(a.ALWAYS,i,4294967295),o.buffers.stencil.setClear(l),o.buffers.stencil.setLocked(!0),t.setRenderTarget(s),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(r),this.clear&&t.clear(),t.render(this.scene,this.camera),o.buffers.color.setLocked(!1),o.buffers.depth.setLocked(!1),o.buffers.color.setMask(!0),o.buffers.depth.setMask(!0),o.buffers.stencil.setLocked(!1),o.buffers.stencil.setFunc(a.EQUAL,1,4294967295),o.buffers.stencil.setOp(a.KEEP,a.KEEP,a.KEEP),o.buffers.stencil.setLocked(!0)}},R=class extends c{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var B=class{constructor(t,r){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),r===void 0){let s=t.getSize(new u);this._width=s.width,this._height=s.height,r=new T(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:g}),r.texture.name="EffectComposer.rt1"}else this._width=r.width,this._height=r.height;this.renderTarget1=r,this.renderTarget2=r.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new v(_),this.copyPass.material.blending=q,this.timer=new Y}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,r){this.passes.splice(r,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let r=this.passes.indexOf(t);r!==-1&&this.passes.splice(r,1)}isLastEnabledPass(t){for(let r=t+1;r<this.passes.length;r++)if(this.passes[r].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let r=this.renderer.getRenderTarget(),s=!1;for(let a=0,o=this.passes.length;a<o;a++){let i=this.passes[a];if(i.enabled!==!1){if(i.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(a),i.render(this.renderer,this.writeBuffer,this.readBuffer,t,s),i.needsSwap){if(s){let l=this.renderer.getContext(),p=this.renderer.state.buffers.stencil;p.setFunc(l.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),p.setFunc(l.EQUAL,1,4294967295)}this.swapBuffers()}M!==void 0&&(i instanceof M?s=!0:i instanceof R&&(s=!1))}}this.renderer.setRenderTarget(r)}reset(t){if(t===void 0){let r=this.renderer.getSize(new u);this._pixelRatio=this.renderer.getPixelRatio(),this._width=r.width,this._height=r.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,r){this._width=t,this._height=r;let s=this._width*this._pixelRatio,a=this._height*this._pixelRatio;this.renderTarget1.setSize(s,a),this.renderTarget2.setSize(s,a);for(let o=0;o<this.passes.length;o++)this.passes[o].setSize(s,a)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var b=class extends c{constructor(t,r,s=null,a=null,o=null){super(),this.scene=t,this.camera=r,this.overrideMaterial=s,this.clearColor=a,this.clearAlpha=o,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new f}render(t,r,s){let a=t.autoClear;t.autoClear=!1;let o,i;this.overrideMaterial!==null&&(i=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(o=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:s),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(o),this.overrideMaterial!==null&&(this.scene.overrideMaterial=i),t.autoClear=a}};var J={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new f(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var S=class n extends c{constructor(t,r=1,s,a){super(),this.strength=r,this.radius=s,this.threshold=a,this.resolution=t!==void 0?new u(t.x,t.y):new u(256,256),this.clearColor=new f(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let o=Math.round(this.resolution.x/2),i=Math.round(this.resolution.y/2);this.renderTargetBright=new T(o,i,{type:g,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let y=new T(o,i,{type:g,depthBuffer:!1});y.texture.name="UnrealBloomPass.h"+h,y.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(y);let L=new T(o,i,{type:g,depthBuffer:!1});L.texture.name="UnrealBloomPass.v"+h,L.texture.generateMipmaps=!1,this.renderTargetsVertical.push(L),o=Math.round(o/2),i=Math.round(i/2)}let l=J;this.highPassUniforms=d.clone(l.uniforms),this.highPassUniforms.luminosityThreshold.value=a,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new x({uniforms:this.highPassUniforms,vertexShader:l.vertexShader,fragmentShader:l.fragmentShader}),this.separableBlurMaterials=[];let p=[6,10,14,18,22];o=Math.round(this.resolution.x/2),i=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(p[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new u(1/o,1/i),o=Math.round(o/2),i=Math.round(i/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=r,this.compositeMaterial.uniforms.bloomRadius.value=.1;let F=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=F,this.bloomTintColors=[new C(1,1,1),new C(1,1,1),new C(1,1,1),new C(1,1,1),new C(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=d.clone(_.uniforms),this.blendMaterial=new x({uniforms:this.copyUniforms,vertexShader:_.vertexShader,fragmentShader:_.fragmentShader,premultipliedAlpha:!0,blending:N,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new f,this._oldClearAlpha=1,this._basic=new z,this._fsQuad=new m(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,r){let s=Math.round(t/2),a=Math.round(r/2);this.renderTargetBright.setSize(s,a);for(let o=0;o<this.nMips;o++)this.renderTargetsHorizontal[o].setSize(s,a),this.renderTargetsVertical[o].setSize(s,a),this.separableBlurMaterials[o].uniforms.invSize.value=new u(1/s,1/a),s=Math.round(s/2),a=Math.round(a/2)}render(t,r,s,a,o){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let i=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),o&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=s.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=s.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let l=this.renderTargetBright;for(let p=0;p<this.nMips;p++)this._fsQuad.material=this.separableBlurMaterials[p],this.separableBlurMaterials[p].uniforms.colorTexture.value=l.texture,this.separableBlurMaterials[p].uniforms.direction.value=n.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[p]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[p].uniforms.colorTexture.value=this.renderTargetsHorizontal[p].texture,this.separableBlurMaterials[p].uniforms.direction.value=n.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[p]),t.clear(),this._fsQuad.render(t),l=this.renderTargetsVertical[p];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,o&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(s),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=i}_getSeparableBlurMaterial(t){let r=[],s=t/3;for(let i=0;i<t;i++)r.push(.39894*Math.exp(-.5*i*i/(s*s))/s);let a=[],o=[];for(let i=1;i<t;i+=2){let l=r[i],p=i+1<t?r[i+1]:0,F=l+p;a.push((i*l+(i+1)*p)/F),o.push(F)}return new x({defines:{KERNEL_PAIRS:a.length},uniforms:{colorTexture:{value:null},invSize:{value:new u(.5,.5)},direction:{value:new u(.5,.5)},centerWeight:{value:r[0]},gaussianOffsets:{value:a},gaussianWeights:{value:o}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(t){return new x({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};S.BlurDirectionX=new u(1,0);S.BlurDirectionY=new u(0,1);var A={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var G=class extends c{constructor(){super(),this.isOutputPass=!0,this.uniforms=d.clone(A.uniforms),this.material=new X({name:A.name,uniforms:this.uniforms,vertexShader:A.vertexShader,fragmentShader:A.fragmentShader}),this._fsQuad=new m(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,r,s){this.uniforms.tDiffuse.value=s.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},H.getTransfer(this._outputColorSpace)===Z&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===k?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===j?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===O?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===U?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===I?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Q?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===V&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};return ae(ne);})();