"use client";

import Barcode from "react-barcode";

export function HandoverBarcode({ value }: { value: string }) {
  return (
    <Barcode 
      value={value} 
      format="CODE128" 
      width={1.5} 
      height={50} 
      displayValue={true} 
      background="transparent"
      lineColor="#000000"
      margin={0}
      fontSize={12}
    />
  );
}
