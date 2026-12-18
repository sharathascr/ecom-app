function reverseString2(s, k){
    const arr= s.split("");
    let pos;
    if(k>s.length){
        pos=arr.length-1;
    }
    else{
        pos=k-1;
    }
    let res=Array.from({length:arr.length});
    for(let i=0; i<arr.length;i++){
        if(k>arr.length){
            res[pos]=arr[i];
            pos--;
        }
        else{
            res[pos]=arr[i];
            pos--;
            if(pos===0 && arr.length>2*k){
                pos=2*k;
            }
        }
    }
    return res.join("");
}

console.log(reverseString2("Sharath", 2));