"""Regenerate optional static fallback posters on Linux with Mesa EGL and Pillow."""
import ctypes as c
import os
from pathlib import Path
from PIL import Image

os.environ['EGL_PLATFORM']='surfaceless'
os.chdir(Path(__file__).resolve().parents[1])
E=c.CDLL('libEGL.so.1')
G=c.CDLL('libGLESv2.so.2')
ptr=c.c_void_p
def array(*a):
    return (c.c_int*len(a))(*a)
def handle(fn,*args):
    fn.restype=ptr
    value=fn(*args)
    if not value:
        raise RuntimeError(fn.__name__)
    return ptr(value)
w,h=1600,900
d=handle(E.eglGetDisplay,0)
assert E.eglInitialize(d,None,None)
conf=ptr()
assert E.eglChooseConfig(d,array(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3038),c.byref(conf),1,c.byref(c.c_int()))
surf=handle(E.eglCreatePbufferSurface,d,conf,array(0x3057,w,0x3056,h,0x3038))
ctx=handle(E.eglCreateContext,d,conf,None,array(0x3098,2,0x3038))
assert E.eglMakeCurrent(d,surf,surf,ctx)
program=G.glCreateProgram()
log=c.create_string_buffer(8192)
for name,mode in [('vert',0x8b31),('frag',0x8b30)]:
    shader=G.glCreateShader(mode)
    source=c.c_char_p(Path(f'src/scene.{name}').read_bytes())
    G.glShaderSource(shader,1,c.byref(source),None)
    G.glCompileShader(shader)
    G.glGetShaderInfoLog(shader,len(log),None,log)
    if log.value: print(log.value)
    G.glAttachShader(program,shader)
G.glLinkProgram(program)
G.glGetProgramInfoLog(program,len(log),None,log)
if log.value: print(log.value)
G.glUseProgram(program)
pos=G.glGetAttribLocation(program,b'position')
assert pos>=0
points=(c.c_float*6)(-1,-1,3,-1,-1,3)
G.glVertexAttribPointer(pos,2,0x1406,0,0,points)
G.glEnableVertexAttribArray(pos)
def uniform(s):
    return G.glGetUniformLocation(program,s.encode())
G.glUniform2f(uniform('resolution'),c.c_float(w),c.c_float(h))
for k in ['zoom','mirror']:
    G.glUniform1f(uniform(k),c.c_float(1.))
pixels=c.create_string_buffer(w*h*4)
for i in range(8):
    G.glUniform1i(uniform('kind'),i)
    G.glDrawArrays(4,0,3)
    G.glReadPixels(0,0,w,h,0x1908,0x1401,pixels)
    assert not G.glGetError()
    im=Image.frombytes('RGBA',(w,h),pixels.raw).transpose(Image.Transpose.FLIP_TOP_BOTTOM).convert('RGB')
    im.save(f'assets/{i}.webp',quality=90)
