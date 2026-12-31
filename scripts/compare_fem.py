"""Optional independent assembly + direct solve. Requires scikit-fem 11 and SciPy."""
import io
import subprocess
import numpy as np
from skfem import MeshTri, Basis, ElementTriP1, BilinearForm, LinearForm, asm, solve, condense
from skfem.helpers import dot, grad


@BilinearForm
def diffusion(u, v, w):
    return w.k * dot(grad(u), grad(v))


@LinearForm
def heating(v, w):
    return w.q * v


def compare(nx):
    ny = nx // 2
    n = (nx + 1) * (ny + 1)
    xy = np.array([(x * .002 / nx, y * .001 / ny) for y in range(ny+1) for x in range(nx+1)]).T
    cells, tags = [], []
    for j in range(ny):
        for i in range(nx):
            a = j * (nx+1) + i
            b = a + nx + 1
            cells.extend([[a,a+1,b], [a+1,b+1,b]] if (i+j)%2 else [[a,a+1,b+1], [a,b+1,b]])
            tags.append(int(3*nx/8 <= i < 5*nx/8 and 3*ny/4 <= j < ny))
    model = ','.join(map(str, ['Y1', nx, ny, nx//4, 3*nx//4, .002, .001, .2, 298.15, 5, .1, 2, .4, *tags]))
    output = subprocess.check_output(['shiki','--frontend','stage0','run','--',model],cwd='examples/bench',text=True)
    data = np.loadtxt(io.StringIO(output),delimiter=',',skiprows=1)
    assert np.allclose(xy.T, data[:,:2], rtol=0, atol=1e-16)
    basis = Basis(MeshTri(xy, np.array(cells).T), ElementTriP1())
    index = np.repeat(tags, 2)
    sigma = np.array([5., .1])[index,None]
    k = np.array([2., .4])[index,None]
    bottom = np.arange(nx+1)
    top = ny*(nx+1)+np.arange(nx//4,3*nx//4+1)
    u = np.zeros(n)
    u[top] = .2
    v = solve(*condense(asm(diffusion,basis,k=sigma), np.zeros(n), x=u, D=np.r_[top,bottom]))
    q = sigma * (basis.interpolate(v).grad**2).sum(axis=0)
    t = 298.15 + solve(*condense(asm(diffusion,basis,k=k), asm(heating,basis,q=q), D=bottom))
    dv, dt = abs(v-data[:,2]).max(), abs(t-data[:,3]).max()
    print(f'{nx},{ny},{dv:.6e},{dt:.6e}')
    assert dv < 1e-8 and dt < 1e-7


print('nx,ny,max_diff_V,max_diff_K')
for width in [8,16,32]:
    compare(width)
