



































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var WP={};



var DATA={
T10:{overs:10,par:11.2,n:3000,k1:1.036,c1:0.011,k2:0.829,c2: -0.003,

mu:[[3.59,3.53,3.41,3.32,3.14,3.04,2.8,2.41,2.41,2.17],
[5.06,4.99,4.81,4.64,4.47,4.22,3.84,3.49,3.49,3.25],
[6.12,6.12,5.91,5.66,5.34,5.15,4.72,4.31,3.87,3.87],
[7.07,6.96,6.77,6.37,6.13,5.85,5.3,4.78,4.21,4.21],
[7.88,7.7,7.37,6.98,6.81,6.34,5.61,5.35,4.38,4.38],
[8.5,8.24,7.89,7.5,7.18,7.01,5.94,5.86,4.49,4.49],
[9.02,8.68,8.35,7.89,7.6,7.43,6.19,6.19,4.57,4.57],
[9.42,9.06,8.73,8.33,7.96,7.81,6.5,6.5,4.62,4.62],
[9.82,9.46,9.01,8.59,8.29,8.14,6.72,6.72,4.65,4.65],
[10.08,9.72,9.31,8.84,8.58,8.46,6.9,6.9,4.67,4.67]],
sd:[[0.95,0.99,0.85,0.99,0.93,0.94,0.91,0.73,0.72,0.7],
[1.02,0.92,0.96,0.98,0.94,0.91,0.92,0.86,0.76,0.73],
[1.05,0.99,1.04,0.99,0.96,1,0.99,0.72,0.8,0.73],
[1.05,1.04,1.06,1.02,0.99,1.04,1.02,0.85,0.73,0.73],
[1.05,1.06,1.1,1.02,0.96,1.07,1.03,0.73,0.73,0.73],
[1.05,1.08,1.13,1.03,0.99,0.98,0.99,0.73,0.73,0.73],
[1.09,1.12,1.14,1.02,0.96,0.9,0.93,0.73,0.73,0.73],
[1.11,1.16,1.09,1.05,1.03,0.96,0.93,0.73,0.73,0.73],
[1.13,1.18,1.01,1.11,0.95,0.96,0.93,0.73,0.73,0.73],
[1.16,1.09,1.05,1,0.95,0.96,0.93,0.73,0.73,0.73]]},
T20:{overs:20,par:8.6,n:3000,k1:1.066,c1: -0.05,k2:0.869,c2: -0.031,

mu:[[3.73,3.68,3.62,3.39,3.34,3.23,2.99,2.77,2.66,2.16],
[5.23,4.96,4.96,4.81,4.73,4.53,4.17,3.85,3.64,2.85],
[6.26,6.07,6.07,5.87,5.75,5.48,4.97,4.57,4.22,3.42],
[7.09,6.91,6.91,6.72,6.59,6.18,5.56,5.25,4.8,3.46],
[7.77,7.75,7.75,7.48,7.24,6.71,6.11,5.79,5.42,4.45],
[8.39,8.35,8.27,8.04,7.65,7.16,6.55,6.03,5.9,5.02],
[8.91,8.91,8.81,8.47,8.02,7.55,6.9,6.32,6.32,5.45],
[9.42,9.35,9.25,8.84,8.35,7.92,7.2,6.44,6.44,5.88],
[9.87,9.82,9.63,9.19,8.71,8.16,7.5,6.87,6.87,6.23],
[10.25,10.23,9.99,9.52,9,8.44,7.73,7.26,7.26,6.56],
[10.71,10.56,10.3,9.82,9.28,8.64,7.93,7.48,7.48,6.88],
[11.02,10.9,10.6,10.08,9.53,8.86,8.13,7.63,7.63,7.17],
[11.41,11.24,10.82,10.31,9.72,9.12,8.34,7.84,7.84,7.44],
[11.78,11.49,11.03,10.49,9.9,9.45,8.49,7.98,7.98,7.72],
[12.06,11.79,11.23,10.7,10.18,9.66,8.58,8.01,8.01,7.98],
[12.36,12.02,11.42,10.88,10.47,9.7,8.7,8.13,8.13,8.13],
[12.55,12.22,11.65,11.22,10.51,9.71,8.8,8.23,8.23,8.23],
[12.77,12.37,11.82,11.46,10.52,9.72,8.87,8.32,8.32,8.32],
[12.94,12.56,11.97,11.47,10.53,9.8,8.95,8.4,8.4,8.4],
[13.07,12.77,12.02,11.48,10.59,9.89,9.03,8.47,8.47,8.47]],
sd:[[1.25,1.14,1.06,0.92,0.96,0.97,0.93,0.92,0.93,1.14],
[1.2,1.1,1,0.96,0.98,0.97,0.96,0.98,0.97,1.51],
[1.25,1.14,0.97,0.97,1.04,0.94,1.04,1.08,1.33,1.66],
[1.14,1.07,0.99,1,1.05,1.07,1.04,1.15,1.45,1.77],
[1.25,1.05,1.02,1.03,1.1,1.13,1.11,1.33,1.45,1.51],
[1.19,1.06,1.05,1.07,1.14,1.17,1.18,1.54,1.58,1.33],
[1.19,1.09,1.06,1.09,1.18,1.18,1.3,1.39,1.41,1.39],
[1.14,1.08,1.07,1.19,1.17,1.19,1.33,1.39,1.14,1.36],
[1.12,1.03,1.11,1.21,1.18,1.27,1.25,1.22,1.11,1.36],
[1.17,1.02,1.15,1.24,1.18,1.3,1.21,1.17,1.11,1.36],
[1.14,1.07,1.19,1.22,1.19,1.26,1.17,1.12,1.11,1.36],
[1.15,1.12,1.21,1.24,1.19,1.31,1.02,1.13,1.11,1.36],
[1.12,1.14,1.25,1.19,1.21,1.32,1.07,1.09,1.11,1.36],
[1.12,1.18,1.26,1.22,1.19,1.31,1.02,1.09,1.11,1.36],
[1.21,1.22,1.29,1.23,1.23,1.17,1.06,1.09,1.11,1.36],
[1.22,1.3,1.26,1.22,1.23,1.06,1.06,1.09,1.11,1.36],
[1.29,1.33,1.26,1.2,1.19,1.1,1.06,1.09,1.11,1.36],
[1.3,1.35,1.3,1.16,1.11,1.1,1.06,1.09,1.11,1.36],
[1.32,1.35,1.15,1.17,1.12,1.1,1.06,1.09,1.11,1.36],
[1.33,1.22,1.18,1.15,1.12,1.1,1.06,1.09,1.11,1.36]]},
ODI:{overs:50,par:5.8,n:2000,k1:1.154,c1: -0.013,k2:0.843,c2:0.161,

mu:[[3.42,3.21,3.11,3.11,3.11,3.11,2.85,2.66,2.6,2.1],
[4.8,4.5,4.37,4.37,4.37,4.37,3.99,3.76,3.56,2.77],
[5.83,5.48,5.34,5.34,5.34,5.15,4.82,4.45,4.1,3.07],
[6.68,6.26,6.14,6.14,6.1,5.88,5.42,5.07,4.46,3.42],
[7.4,6.92,6.91,6.87,6.65,6.45,5.96,5.46,4.8,3.68],
[8.05,7.54,7.53,7.42,7.12,6.92,6.41,5.9,5.05,3.69],
[8.63,8.12,7.98,7.88,7.64,7.32,6.78,6.28,5.18,3.84],
[9.15,8.64,8.59,8.39,8.14,7.67,7.16,6.48,5.33,4.13],
[9.62,9.05,9.05,8.84,8.43,8.01,7.42,6.7,5.59,4.36],
[10.06,9.49,9.49,9.27,8.78,8.32,7.64,6.92,5.81,4.37],
[10.46,9.91,9.91,9.56,9.13,8.57,7.86,7.16,6.02,4.38],
[10.84,10.32,10.15,9.86,9.38,8.84,8.15,7.26,6.03,4.39],
[11.15,10.67,10.51,10.08,9.69,9.06,8.4,7.33,6.04,4.4],
[11.49,11.01,10.73,10.4,9.88,9.32,8.49,7.57,6.05,4.41],
[11.84,11.21,11.01,10.7,10.11,9.56,8.57,7.58,6.06,4.42],
[12.14,11.51,11.33,10.84,10.37,9.74,8.67,7.62,6.28,4.43],
[12.45,11.75,11.55,11.06,10.59,9.9,8.75,7.9,6.33,4.44],
[12.69,12.07,11.82,11.29,10.76,10.08,8.87,8.03,6.34,4.45],
[12.91,12.28,12.01,11.52,10.92,10.24,9.05,8.16,6.35,4.46],
[13.06,12.68,12.17,11.71,11.1,10.48,9.14,8.21,6.36,4.47],
[13.31,12.88,12.35,11.91,11.24,10.55,9.49,8.22,6.37,4.48],
[13.57,13.09,12.58,12.09,11.41,10.66,9.6,8.23,6.47,4.49],
[13.81,13.3,12.74,12.27,11.58,10.7,9.61,8.33,6.48,4.5],
[14.01,13.49,12.9,12.49,11.72,10.86,9.62,8.34,6.49,4.51],
[14.25,13.67,13.04,12.64,11.84,11.01,9.74,8.35,6.5,4.52],
[14.37,13.89,13.21,12.76,11.98,11.16,9.75,8.36,6.51,4.53],
[14.56,14.01,13.42,12.88,12.09,11.19,9.83,8.37,6.52,4.54],
[14.71,14.18,13.57,13.02,12.22,11.33,9.84,8.38,6.53,4.55],
[14.91,14.34,13.68,13.16,12.23,11.54,9.85,8.4,6.71,4.56],
[15.15,14.47,13.83,13.3,12.3,11.6,9.86,8.41,6.81,4.57],
[15.28,14.63,13.99,13.42,12.43,11.61,9.87,8.45,6.82,4.58],
[15.41,14.76,14.13,13.58,12.45,11.62,9.88,8.46,6.83,4.59],
[15.47,14.89,14.27,13.7,12.52,11.63,10.09,8.48,6.84,4.6],
[15.59,15.05,14.39,13.78,12.71,11.64,10.19,8.49,6.85,4.61],
[15.79,15.15,14.55,13.85,12.72,11.65,10.28,8.5,6.86,4.62],
[15.92,15.28,14.68,13.91,12.81,11.67,10.38,8.51,6.87,4.63],
[16.06,15.39,14.82,13.95,13,11.68,10.4,8.52,6.88,4.64],
[16.14,15.52,14.92,14.04,13.07,11.82,10.41,8.53,6.89,4.65],
[16.25,15.68,15,14.13,13.26,11.83,10.42,8.54,6.9,4.66],
[16.42,15.76,15.16,14.14,13.27,11.84,10.43,8.55,6.91,4.67],
[16.49,15.89,15.22,14.2,13.28,11.85,10.44,8.56,6.92,4.68],
[16.55,16.01,15.23,14.21,13.3,11.86,10.45,8.57,6.93,4.69],
[16.66,16.1,15.24,14.41,13.31,12.06,10.46,8.58,6.94,4.7],
[16.77,16.15,15.25,14.42,13.32,12.11,10.47,8.59,6.95,4.71],
[16.85,16.17,15.35,14.43,13.33,12.12,10.48,8.6,6.96,4.72],
[16.88,16.21,15.58,14.56,13.34,12.14,10.49,8.61,6.97,4.73],
[16.93,16.3,15.76,14.57,13.35,12.17,10.5,8.62,6.98,4.74],
[16.98,16.43,15.77,14.68,13.47,12.19,10.51,8.63,6.99,4.75],
[17.02,16.63,15.78,14.74,13.5,12.21,10.52,8.64,7,4.76],
[17.08,16.64,15.85,14.79,13.54,12.23,10.53,8.65,7.01,4.77]],
sd:[[1.66,1.57,1.54,1.34,1.16,1,0.89,0.85,0.93,1.16],
[1.66,1.57,1.54,1.28,1.15,1.01,0.82,0.9,1.1,1.43],
[1.66,1.57,1.46,1.23,1.15,1.01,0.92,1,1.36,1.72],
[1.66,1.57,1.4,1.28,1.16,0.98,1.03,1.07,1.5,1.78],
[1.66,1.57,1.4,1.29,1.13,1.03,1.04,1.24,1.62,1.89],
[1.66,1.57,1.37,1.29,1.09,1.09,1.2,1.33,1.71,2.07],
[1.66,1.57,1.36,1.33,1.15,1.13,1.25,1.47,1.77,2.1],
[1.66,1.45,1.29,1.29,1.12,1.2,1.31,1.64,1.84,2.09],
[1.66,1.48,1.22,1.33,1.15,1.24,1.49,1.78,1.81,2.1],
[1.66,1.48,1.19,1.3,1.19,1.37,1.53,1.8,1.8,2.14],
[1.66,1.34,1.22,1.28,1.18,1.43,1.56,1.83,1.74,2.03],
[1.66,1.31,1.29,1.3,1.29,1.44,1.57,1.97,1.93,2.09],
[1.54,1.3,1.22,1.35,1.27,1.51,1.66,1.81,1.96,1.94],
[1.53,1.26,1.28,1.32,1.34,1.51,1.74,1.78,1.92,1.84],
[1.52,1.31,1.28,1.37,1.37,1.48,1.74,1.76,1.94,1.72],
[1.51,1.34,1.25,1.41,1.38,1.49,1.79,1.8,1.82,1.64],
[1.5,1.35,1.3,1.41,1.42,1.54,1.81,1.79,1.85,1.9],
[1.49,1.32,1.34,1.39,1.48,1.65,1.76,1.81,1.98,1.91],
[1.5,1.36,1.41,1.37,1.51,1.68,1.71,1.79,1.95,1.88],
[1.56,1.31,1.38,1.43,1.56,1.59,1.78,1.77,1.93,1.84],
[1.51,1.31,1.41,1.42,1.56,1.73,1.63,1.77,1.85,1.81],
[1.5,1.32,1.39,1.4,1.61,1.78,1.73,1.69,1.94,1.69],
[1.49,1.33,1.4,1.41,1.6,1.82,1.67,1.66,1.7,1.84],
[1.42,1.38,1.4,1.41,1.66,1.72,1.77,1.73,1.6,1.78],
[1.38,1.37,1.45,1.44,1.66,1.8,1.72,1.72,1.71,1.99],
[1.39,1.34,1.48,1.49,1.7,1.84,1.88,1.65,1.83,1.82],
[1.36,1.39,1.45,1.5,1.75,1.89,1.64,1.8,1.87,1.69],
[1.41,1.45,1.46,1.54,1.7,1.9,1.96,1.72,1.78,1.71],
[1.42,1.44,1.43,1.59,1.8,1.83,1.97,1.73,1.77,1.75],
[1.36,1.45,1.44,1.59,1.84,1.9,2.05,1.81,1.49,1.75],
[1.41,1.42,1.47,1.58,1.88,2.17,2.04,1.58,1.54,1.68],
[1.39,1.47,1.49,1.63,1.85,2.21,1.92,1.52,1.55,1.62],
[1.38,1.46,1.5,1.66,1.91,2.27,1.78,1.44,1.63,1.75],
[1.36,1.47,1.52,1.77,1.86,2.15,1.68,1.41,1.55,1.78],
[1.32,1.49,1.51,1.81,1.97,2.01,1.59,1.72,1.55,1.75],
[1.32,1.52,1.53,1.87,1.88,1.97,1.57,1.58,1.55,1.75],
[1.31,1.52,1.57,1.91,1.74,1.97,1.4,1.46,1.55,1.75],
[1.37,1.53,1.61,1.87,1.86,1.89,1.58,1.41,1.55,1.75],
[1.4,1.52,1.66,1.85,1.79,1.96,1.35,1.38,1.55,1.75],
[1.41,1.52,1.66,1.87,1.84,1.97,1.61,1.44,1.55,1.75],
[1.49,1.54,1.72,1.94,1.81,1.84,1.61,1.44,1.55,1.75],
[1.55,1.61,1.73,2.06,1.97,1.71,1.38,1.44,1.55,1.75],
[1.56,1.6,1.88,1.89,2.16,1.47,1.38,1.44,1.55,1.75],
[1.57,1.67,1.92,2.07,1.8,1.47,1.38,1.44,1.55,1.75],
[1.61,1.75,1.95,2.02,1.76,1.47,1.38,1.44,1.55,1.75],
[1.67,1.83,2.01,1.7,1.77,1.47,1.38,1.44,1.55,1.75],
[1.73,1.86,1.87,1.92,1.49,1.47,1.38,1.44,1.55,1.75],
[1.75,1.9,2.04,1.54,1.49,1.47,1.38,1.44,1.55,1.75],
[1.8,1.92,1.61,1.54,1.49,1.47,1.38,1.44,1.55,1.75],
[1.83,1.57,1.54,1.54,1.49,1.47,1.38,1.44,1.55,1.75]]}
};




WP.WHY='The chance each side wins, from the score now.';

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}

function phi(z){
var x=Math.abs(z)/Math.SQRT2,t=1/(1+0.3275911*x);
var y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);
return z>=0?0.5*(1+y):0.5*(1-y);
}
WP.phi=phi;

function phiInv(p){
p=clamp(p,1e-9,1-1e-9);
var a=[-39.69683028665376,220.9460984245205,-275.9285104469687,138.3577518672690,-30.66479806614716,2.506628277459239];
var b=[-54.47609879822406,161.5858368580409,-155.6989798598866,66.80131188771972,-13.28068155288572];
var c=[-0.007784894002430293,-0.3223964580411365,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783];
var d=[0.007784695709041462,0.3224671290700398,2.445134137142996,3.754408661907416];
var q,r;
if(p<0.02425){q=Math.sqrt(-2*Math.log(p));return(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}
if(p>1-0.02425){q=Math.sqrt(-2*Math.log(1-p));return-(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}
q=p-0.5;r=q*q;
return(((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
}
WP.phiInv=phiInv;

var GH_X=[-3.750439717725742,-2.366759410734541,-1.154405394739968,0,1.154405394739968,2.366759410734541,3.750439717725742];
var GH_W=[0.0005482688559722184,0.03075712396758654,0.2401231786050126,0.4571428571428571,0.2401231786050126,0.03075712396758654,0.0005482688559722184];
function table(format){
var D=WP.data(),f=String(format||'').toUpperCase();
if(f==='HUNDRED')return D&&D.T20||null;
return D&&D[f]||null;
}

WP.data=function(){return DATA;};
WP.use=function(d){DATA=d;return DATA;};



function rest(T,ballsLeft,wickets){
var w=clamp(wickets|0,0,9),bl=clamp(ballsLeft,0,T.overs*6);
if(bl<=0||wickets>=10)return{mu:0,sd:0.05};
var o=bl/6,lo=Math.floor(o),hi=Math.ceil(o),f=o-lo;
function at(k,arr){return k<=0?(arr===T.sd?0.05:0):arr[k-1][w];}
var mu=at(lo,T.mu)+(at(hi,T.mu)-at(lo,T.mu))*f;
var sd=at(lo,T.sd)+(at(hi,T.sd)-at(lo,T.sd))*f;
return{mu:mu,sd:Math.max(0.05,sd)};
}
WP.rest=function(format,ballsLeft,wickets){var T=table(format);return T?rest(T,ballsLeft,wickets):null;};


function chaseZ(T,need,ballsLeft,wickets,s){
var r=rest(T,ballsLeft,wickets);
return(r.mu-Math.sqrt(Math.max(0,need-0.5)/s))/r.sd;
}
WP.chaseZ=function(format,need,ballsLeft,wickets,scale){var T=table(format);return T?chaseZ(T,need,ballsLeft,wickets,num(scale,1)>0?num(scale,1):1):null;};
WP.chase=function(format,need,ballsLeft,wickets,scale){
var T=table(format);
if(!T)return null;
if(need<=0)return 1;
if(ballsLeft<=0||wickets>=10)return 0;
return phi(T.k2*chaseZ(T,need,ballsLeft,wickets,num(scale,1)>0?num(scale,1):1)+T.c2);
};

function firstP0(T,format,runs,balls,wickets,s1,s2){
var r=rest(T,T.overs*6-balls,wickets),p=0;
for(var i=0;i<GH_X.length;i++){
var x=Math.max(0,r.mu+r.sd*GH_X[i]),total=runs+s1*x*x;
p+=GH_W[i]*(1-WP.chase(format,total+1,T.overs*6,0,s2));
}
return clamp(p,0,1);
}
WP.firstP0=function(format,runs,balls,wickets,scale1,scale2){
var T=table(format);
return T?firstP0(T,format,runs,balls,wickets,num(scale1,1)>0?num(scale1,1):1,num(scale2,1)>0?num(scale2,1):1):null;
};
WP.first=function(format,runs,balls,wickets,scale1,scale2){
var T=table(format);
if(!T)return null;
var p0=WP.firstP0(format,runs,balls,wickets,scale1,scale2);

if(balls>=T.overs*6||wickets>=10)return p0;
return phi(T.k1*phiInv(p0)+T.c1);
};


function FM(){return TC.FullMatch||null;}
WP.supports=function(fm){
if(!fm||typeof fm!=='object'|| !Array.isArray(fm.innings))return false;
var T=table(fm.format);
if(!T||fm.test||fm.so)return false;
if(num(fm.rain?fm.rain.full:fm.overs,T.overs)!==T.overs)return false;
if(fm.wickets>0&&fm.wickets<10)return false;
return!!fm.innings[0];
};

function scaleOf(fm,inn,side,other){
var T=table(fm.format),F=FM(),r=inn&&num(inn.parRpo,0);
if(!r&&F&&typeof F.parRpo==='function'&&fm.teams&&fm.teams[side]&&fm.teams[other]){
try{r=F.parRpo(fm,inn||{battingSide:side,bowlingSide:other});}catch(e){r=0;}
}
return r>0&&T&&T.par>0?clamp(r/T.par,0.4,1.6):1;
}
function sidesOf(fm){
var a=fm.innings[0],first=a&&a.battingSide?a.battingSide:fm.battingFirst||'A';
return{first:first,second:first==='A'?'B':'A'};
}


function limOf(fm,k,T){var I=fm.innings[k];return fm.rain&&I&&isFinite(I.oversLimit)&&I.oversLimit>0?I.oversLimit:T.overs;}

function pAt(fm,k,runs,balls,wickets,sc){
var T=table(fm.format);

if(k===0)return WP.first(fm.format,runs,Math.max(0,T.overs*6-(limOf(fm,0,T)*6-balls)),wickets,sc[0],sc[1]);
var target=sc.target;
return 1-WP.chase(fm.format,target-runs,limOf(fm,1,T)*6-balls,wickets,sc[1]);
}
function scales(fm){
var s=sidesOf(fm),a=fm.innings[0],b=fm.innings[1]||null;
var out=[scaleOf(fm,a,s.first,s.second),scaleOf(fm,b,s.second,s.first)];
out.target=b&&typeof b.target==='number'?b.target:(a.runs|0)+1;
return out;
}
function resultP(fm,first){
var r=fm.result;
if(!r)return null;
if(r.tied&& !r.winner)return 0.5;
if(!r.winner)return 0.5;
return r.winner===first?1:0;
}
function teamShort(fm,side){
var t=fm.teams&&fm.teams[side]||{};
var pick=[t.short,t.id,t.name].filter(function(x){return x!==undefined&&x!==null&&String(x)!=='';}),code=null;
pick.forEach(function(x){if(code===null&&String(x).length<=5)code=x;});
return String(code!==null?code:pick[0]||side).toUpperCase();
}

function teamName(fm,side){
var t=fm.teams&&fm.teams[side]||{};
return String(t.name||teamShort(fm,side)).toUpperCase();
}

function pcts(p,done){
var a=Math.round(p*100);
if(!done)a=clamp(a,1,99);
return[a,100-a];
}
var DOT=String.fromCharCode(160,183,32);

WP.state=function(fm){
if(!WP.supports(fm))return null;
var s=sidesOf(fm),sc=scales(fm),p=resultP(fm,s.first),done=p!==null;
if(!done){
var k=fm.innings[1]?1:0,I=fm.innings[k];
if(k===0&&I.status!=='in_progress')p=1-WP.chase(fm.format,sc.target,(fm.rain?num(fm.overs,table(fm.format).overs):table(fm.format).overs)*6,0,sc[1]);
else p=pAt(fm,k,I.runs|0,I.balls|0,I.wickets|0,sc);
}
if(p===null|| !isFinite(p))return null;
var pc=pcts(p,done),A=teamShort(fm,s.first),B=teamShort(fm,s.second);
return{p:p,first:s.first,second:s.second,done:done,
teams:[{side:s.first,short:A,name:teamName(fm,s.first),pct:pc[0]},{side:s.second,short:B,name:teamName(fm,s.second),pct:pc[1]}],
text:'WIN '+pc[0]+'%'+DOT+pc[1]+'%',line:A+' '+pc[0]+'%'+DOT+pc[1]+'% '+B};
};

WP.series=function(fm){
if(!WP.supports(fm))return null;
var T=table(fm.format),s=sidesOf(fm),sc=scales(fm),pts=[];
pts.push({x:0,p:WP.first(fm.format,0,0,0,sc[0],sc[1]),w:false,inn:0,r:0,k:0});
[0,1].forEach(function(k){
var I=fm.innings[k];
if(!I)return;
var log=Array.isArray(I.overLog)?I.overLog:[],lastW=0,base=k*T.overs;
if(k===1)pts.push({x:base,p:1-WP.chase(fm.format,sc.target,limOf(fm,1,T)*6,0,sc[1]),w:false,brk:true,inn:1,r:0,k:0});
log.forEach(function(q,o){
if(!q)return;
var runs=q[0]|0,wk=q[1]|0,balls=(o+1)*6;
pts.push({x:base+o+1,p:pAt(fm,k,runs,balls,wk,sc),w:wk>lastW,inn:k,r:runs,k:wk});
lastW=wk;
});

var b=I.balls|0;
if(b>log.length*6)pts.push({x:base+b/6,p:pAt(fm,k,I.runs|0,b,I.wickets|0,sc),w:(I.wickets|0)>lastW,inn:k,r:I.runs|0,k:I.wickets|0});
});
var rp=resultP(fm,s.first);
if(rp!==null&&pts.length)pts[pts.length-1].p=rp;
pts.forEach(function(q){q.p=clamp(q.p,0,1);});
return{teams:[teamShort(fm,s.first),teamShort(fm,s.second)],sides:[s.first,s.second],overs:T.overs,pts:pts,brk:T.overs,done:rp!==null};
};










WP.TURN_MIN=0.2;
WP.turningPoint=function(fm,line){
if(!fm|| !fm.result)return null;
var L=line||WP.series(fm);
if(!L|| !L.done||L.pts.length<2)return null;
var pts=L.pts,cands=[];
for(var j=1;j<pts.length;j++){
for(var n=1;n<=3&&j-n>=0;n++){
var a=pts[j-n],b=pts[j];
if(a.inn!==b.inn||b.brk)break;
cands.push({a:a,b:b,n:n,swing:b.p-a.p});
}
}

var win=fm.result.winner,dir= !win?0:win===L.sides[0]?1: -1;
if(dir)cands=cands.filter(function(c){return c.swing*dir>0;});
if(!cands.length)return null;
var best=cands[0];
cands.forEach(function(c){if(Math.abs(c.swing)>Math.abs(best.swing))best=c;});
if(Math.abs(best.swing)<WP.TURN_MIN)return null;

var pick=best;
cands.forEach(function(c){
if(c.n<pick.n&&c.swing*best.swing>0&&Math.abs(c.swing)>=0.85*Math.abs(best.swing))pick=c;
});
var inn=pick.b.inn,base=inn*L.overs;
var from=Math.max(1,Math.ceil(pick.a.x-base+0.001)),to=Math.max(from,Math.ceil(pick.b.x-base-0.001));
var runs=Math.max(0,pick.b.r-pick.a.r),wk=Math.max(0,pick.b.k-pick.a.k);
var batGain=inn===0?pick.swing>0:pick.swing<0;
var t={inn:inn,from:from,to:to,runs:runs,wickets:wk,swing:pick.swing,gainer:batGain?'bat':'bowl',
bat:L.sides[inn],bowl:L.sides[1-inn],x0:pick.a.x,x1:pick.b.x};
var codes={};
codes[L.sides[0]]=L.teams[0];codes[L.sides[1]]=L.teams[1];
t.text=WP.turnWords(t,function(side){return codes[side]||side;});
return t;
};






WP.turnWords=function(t,code){
var plural=function(k,one,many){return k+' '+(k===1?one:many);};
var wkW=function(k){return k===1?'A WICKET':k+' WICKETS';};
var bat=String(code(t.bat)||''),bowl=String(code(t.bowl)||''),runs=t.runs|0,wk=t.wickets|0,what;
if(t.gainer==='bat')what=bat+' SCORED '+plural(runs,'RUN','RUNS')+(wk?' AND LOST '+wkW(wk):'');
else if(wk)what=bowl+' TOOK '+wkW(wk)+' FOR '+plural(runs,'RUN','RUNS');
else what=bat+(runs?' MADE ONLY '+plural(runs,'RUN','RUNS'):' MADE NO RUNS');
var when=(t.from===t.to?'OVER '+t.from:'OVERS '+t.from+'-'+t.to)+(t.inn===0?' OF THE FIRST INNINGS':' OF THE CHASE');
return when+': '+what;
};



WP.COMEBACK_MAX=0.2;
WP.comeback=function(fm,line){
if(!fm|| !fm.result|| !fm.result.winner)return null;
var L=line||WP.series(fm);
if(!L|| !L.done)return null;
var k=L.sides[0]===fm.result.winner?0:1,low=1;
L.pts.forEach(function(q){var v=k===0?q.p:1-q.p;if(v<low)low=v;});
if(low>WP.COMEBACK_MAX)return null;
return{side:fm.result.winner,short:L.teams[k],pct:Math.max(1,Math.round(low*100))};
};

TC.WinPredictor=WP;
})(typeof window!=='undefined'?window:globalThis);
