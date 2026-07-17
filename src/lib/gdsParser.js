const airports = {
  CAI: 'القاهرة',
  JED: 'جدة',
  MED: 'المدينة المنورة',
  HBE: 'برج العرب'
};

const airlines = {
  SV: 'الخطوط السعودية',
  E5: 'نسما للطيران',
  MS: 'مصر للطيران',
  XY: 'طيران ناس'
};

const months = {
  JAN: 'يناير', FEB: 'فبراير', MAR: 'مارس', APR: 'أبريل',
  MAY: 'مايو', JUN: 'يونيو', JUL: 'يوليو', AUG: 'أغسطس',
  SEP: 'سبتمبر', OCT: 'أكتوبر', NOV: 'نوفمبر', DEC: 'ديسمبر'
};

const formatDateAr = (dateStr) => {
   if (!dateStr || dateStr.length !== 5) return dateStr;
   const day = dateStr.substring(0, 2);
   const monthCode = dateStr.substring(2, 5).toUpperCase();
   const monthName = months[monthCode] || monthCode;
   return `${day} ${monthName}`;
};

const getNextDayAr = (dateStr) => {
   if (!dateStr || dateStr.length !== 5) return dateStr;
   const day = parseInt(dateStr.substring(0, 2), 10);
   const monthCode = dateStr.substring(2, 5).toUpperCase();
   const monthIdx = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"].indexOf(monthCode);
   if (monthIdx === -1) return formatDateAr(dateStr);
   const d = new Date(new Date().getFullYear(), monthIdx, day + 1);
   const dString = String(d.getDate()).padStart(2, '0');
   const mCode = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"][d.getMonth()];
   return formatDateAr(dString + mCode);
};

const getAirportName = (code) => airports[code?.toUpperCase()] || code;
const getAirlineName = (code) => airlines[code?.toUpperCase()] || (code + ' للطيران');

const parseFlightLine = (line) => {
   const parts = line.split(' ').filter(Boolean);
   if (parts.length < 5) return null;
   
   let flightNumPart = parts[0];
   let i = 1;
   if (parts[1] && parts[1].match(/^\d+$/)) {
      flightNumPart = parts[0] + parts[1];
      i = 2;
   } else if (!parts[0].match(/\d/)) {
      flightNumPart = parts[0] + (parts[1] || '');
      i = 2;
   }

   const airlineCode = flightNumPart.substring(0, 2).replace(/\d/g, '');
   const airlineName = getAirlineName(airlineCode);
   const flightNumber = flightNumPart;

   let dateStr = '';
   let dateIdx = -1;
   for (let j = i; j < parts.length; j++) {
     if (parts[j].match(/^\d{2}[A-Za-z]{3}$/)) {
        dateStr = parts[j];
        dateIdx = j;
        break;
     }
   }

   let routeStr = '';
   let routeIdx = -1;
   for (let j = i; j < parts.length; j++) {
     if (parts[j].length === 6 && parts[j].match(/^[A-Za-z]{6}$/)) {
        routeStr = parts[j];
        routeIdx = j;
        break;
     }
   }

   let seatBlock = '';
   let seatIdx = -1;
   for (let j = i; j < parts.length; j++) {
     const match = parts[j].match(/^([A-Za-z]{2})(\d+)$/);
     if (match) {
       seatBlock = match[0];
       seatIdx = j;
       break;
     }
   }

   const times = [];
   const timeIdx = [];
   for (let j = i; j < parts.length; j++) {
     if (parts[j].match(/^\d{4}$/) && times.length < 2) {
       times.push(parts[j]);
       timeIdx.push(j);
     }
   }

   let depTime = '', arrTime = '', isNextDay = false, duration = '';
   if (times.length >= 2) {
      depTime = times[0].substring(0,2) + ':' + times[0].substring(2,4);
      arrTime = times[1].substring(0,2) + ':' + times[1].substring(2,4);
      if (parseInt(times[1]) < parseInt(times[0])) isNextDay = true;
      
      const dh = parseInt(times[0].substring(0,2), 10);
      const dm = parseInt(times[0].substring(2,4), 10);
      const ah = parseInt(times[1].substring(0,2), 10);
      const am = parseInt(times[1].substring(2,4), 10);
      let totalMin = (ah * 60 + am + (isNextDay ? 24 * 60 : 0)) - (dh * 60 + dm);
      if (totalMin < 0) totalMin += 24 * 60;
      const sh = Math.floor(totalMin / 60);
      const sm = totalMin % 60;
      duration = `${sh > 0 ? sh + ' ساعة' : ''} ${sm > 0 ? 'و ' + sm + ' دقيقة' : ''}`.trim();
   }

   const depAirportCode = routeStr ? routeStr.substring(0, 3) : '';
   const arrAirportCode = routeStr ? routeStr.substring(3, 6) : '';

   const mappedIndices = new Set([0, 1, ...timeIdx]);
   if (i > 1 && parts[1] && parts[1].match(/^\d+$/)) {
      // do nothing
   } else if (!parts[0].match(/\d/) && parts[1]) {
      // do nothing
   }
   
   if (dateIdx !== -1) mappedIndices.add(dateIdx);
   if (routeIdx !== -1) mappedIndices.add(routeIdx);
   if (seatIdx !== -1) mappedIndices.add(seatIdx);

   const unknownFields = parts.filter((_, idx) => !mappedIndices.has(idx)).join(' ');

   return {
     airlineCode,
     airlineName,
     flightNumber,
     dateRaw: dateStr,
     dateAr: formatDateAr(dateStr),
     arrDateAr: isNextDay ? getNextDayAr(dateStr) : formatDateAr(dateStr),
     depAirportRaw: depAirportCode,
     arrAirportRaw: arrAirportCode,
     depAirport: getAirportName(depAirportCode),
     arrAirport: getAirportName(arrAirportCode),
     depTime,
     arrTime,
     isNextDay,
     duration,
     seatBlock,
     seatCount: seatBlock ? seatBlock.replace(/[^0-9]/g, '') : '',
     unknownFields
   };
};

const parseGDS = (gdsRawText, currentFormData) => {
    if (!gdsRawText) return null;
    
    const lines = gdsRawText.trim().split('\n').filter(l => l.trim().length > 0);
    if (lines.length === 0) return null;

    const outBound = parseFlightLine(lines[0]);
    const returnBound = lines.length > 1 ? parseFlightLine(lines[1]) : null;

    if (!outBound) return null;

    let autoGeneratedSummary = `رحلة الذهاب\n${outBound.airlineName}\n${outBound.flightNumber}\n${outBound.depAirport} → ${outBound.arrAirport}\n${outBound.dateAr}\n${outBound.depTime} → ${outBound.arrTime}\nعدد المقاعد المؤكدة: ${outBound.seatCount}`;

    if (returnBound) {
       autoGeneratedSummary += `\n\nرحلة العودة\n${returnBound.airlineName}\n${returnBound.flightNumber}\n${returnBound.depAirport} → ${returnBound.arrAirport}\n${returnBound.dateAr}\n${returnBound.depTime} → ${returnBound.arrTime}\nعدد المقاعد المؤكدة: ${returnBound.seatCount}`;
    }

    return {
      ...currentFormData,
      airlineName: outBound.airlineName,
      departureFlightNumber: outBound.flightNumber,
      returnFlightNumber: returnBound ? returnBound.flightNumber : '',
      departureAirport: outBound.depAirportRaw,
      arrivalAirport: outBound.arrAirportRaw,
      departureDate: outBound.dateRaw,
      returnDate: returnBound ? returnBound.dateRaw : '',
      departureTime: outBound.depTime,
      arrivalTime: outBound.arrTime,
      returnDepartureTime: returnBound ? returnBound.depTime : '',
      returnArrivalTime: returnBound ? returnBound.arrTime : '',
      seatBlock: outBound.seatBlock || currentFormData.seatBlock,
      returnSeatBlock: returnBound ? returnBound.seatBlock : currentFormData.returnSeatBlock || '',
      returnAirlineName: returnBound ? returnBound.airlineName : '',
      returnDepartureAirport: returnBound ? returnBound.depAirportRaw : '',
      returnArrivalAirport: returnBound ? returnBound.arrAirportRaw : '',
      autoGeneratedSummary,
      status: 'Planned'
    };
};

export { airports, airlines, months, formatDateAr, getNextDayAr, getAirportName, getAirlineName, parseFlightLine, parseGDS };
