"""单件东西抠底：python matte1.py 图.png 输出.png"""
import sys,os
A=sys.argv[:];sys.argv=A[:1];sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../art')
import numpy as np
from PIL import Image
import post
im=np.array(Image.open(A[1]).convert('RGB'));Image.fromarray(post.refine(im,post.flat(im,post.matte(im)))).save(A[2]);print('ok')
