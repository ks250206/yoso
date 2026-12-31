"""Independently reproduce the initial loaded notch with scikit-fem 11.
Run at the repository root. Targets the spectral plane-strain model of meshes.
"""
import csv
import numpy as np
from scipy.sparse import diags
from skfem import MeshTri, Basis, ElementTriP1, ElementVector, BilinearForm, asm, solve, condense
from skfem.helpers import sym_grad, trace, ddot
from skfem.models.poisson import laplace

mu = 2e10
lam = 2e10
gc, length, residual = 5., 1.5e-6, .001


@BilinearForm
def elasticity(u, v, w):
    eu, ev = sym_grad(u), sym_grad(v)
    return w.g * (2*mu*ddot(eu, ev) + lam*trace(eu)*trace(ev))


def notch(nx, graded=False):
    xy = np.array([(i, j) for j in range(nx+1) for i in range(nx+1)]).T * (6e-6/nx)
    if graded:
        t = xy / 3e-6 - 1
        xy = 3e-6 * (1 + t * (1 + 2 * abs(t)) / 3)
    cells = []
    for j in range(nx):
        for i in range(nx):
            a = j*(nx+1)+i
            b = a+nx+1
            cells.extend([[a,a+1,b], [a+1,b+1,b]] if (i+j)%2 else [[a,a+1,b+1], [a,b+1,b]])
    mesh = MeshTri(xy, np.array(cells).T)
    scalar = Basis(mesh, ElementTriP1())
    vec = Basis(mesh, ElementVector(ElementTriP1()))
    fixed = np.r_[1, 2*np.where((xy[0]<1e-14) | (xy[0]>6e-6-1e-14))[0]]
    values = np.zeros(vec.N)
    values[::2] = 0.0005*xy[0]
    seed = np.where((abs(xy[0]-3e-6)<1e-8) & (xy[1]<3e-6+1e-14))[0]
    d = np.zeros(scalar.N)
    d[seed] = 1
    k = gc*length*asm(laplace,scalar)
    weight = scalar.dx.sum(axis=1)/3

    def lump(v):
        return np.bincount(mesh.t.ravel(), weights=np.tile(weight*v,3))

    for _ in range(80):
        g = residual+(1-residual)*((1-d[mesh.t])**2).mean(axis=0)
        a = asm(elasticity,vec,g=g[:,None])
        u = solve(*condense(a,np.zeros(vec.N),x=values.copy(),D=fixed))
        strain = sym_grad(vec.interpolate(u))[:,:,:,0].transpose(2,0,1)
        pos = np.maximum(0.,np.linalg.eigvalsh(strain))
        vol = np.maximum(0.,np.trace(strain,axis1=1,axis2=2))
        h = .5*lam*vol**2 + mu*(pos**2).sum(axis=1)
        rhs = lump(2*(1-residual)*h)
        system = k+diags(rhs+lump(gc/length))
        trial = solve(*condense(system,rhs,x=d.copy(),D=seed))
        if np.max(abs(trial-d)) < 1e-11:
            probe = np.argmin(((xy - np.array([[3e-6], [4e-6]]))**2).sum(axis=0))
            assert abs(xy[1, probe] - 4e-6) < 1e-14
            return trial[probe]
        d = trial
    raise ArithmeticError('staggered solve did not converge')


print('nx,yoso,scikit_fem,abs_diff')
with open('docs/experiments/meshes.csv') as f:
    for row in csv.DictReader(f):
        if float(row['dt_s']) != 1:
            continue
        n = int(row['nx'])
        d = float(row['d_initial'])
        expected = notch(n)
        print(f'{n},{d},{expected},{abs(d-expected):.4e}')
        assert abs(d-expected) < 1e-7

# The graded studies use a different node index for the same physical probe.
with open('docs/refinement.csv') as f:
    for row in csv.DictReader(f):
        if row['mode'] != 'graded' or float(row['dt_s']) != 1:
            continue
        n = int(row['nx'])
        expected = notch(n, graded=True)
        difference = abs(float(row['d_initial']) - expected)
        print(f'graded n={n}: initial damage difference {difference:.4e}')
        assert difference < 1e-7
