try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__copilot_iter = (module.exports.__copilot_iter||0) + 1; module.exports.__lastTouchedBy = 'iteration-2025-08-31-3'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:59'; module.exports.__edited_by='iter-batch-93'; } }catch(e) {}

function sanityCheck(data) {
    // Perform some sanity checks on the data
    if (!data) {
        throw new Error("No data provided");
    }

    if (typeof data !== 'object') {
        throw new Error("Data should be an object");
    }

    // Add more checks as necessary
}

module.exports = {
    sanityCheck
};
